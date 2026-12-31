import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import test from 'node:test';
import Ajv from 'ajv';
import projectSchema from '../../schemas/project.schema.json' with { type: 'json' };
import sceneSchema from '../../schemas/scene-index.schema.json' with { type: 'json' };
import { build, inspect } from '../../src/index.mjs';
import { read } from '../../src/tools/hash.mjs';
import { gamePath } from '../../src/pipeline/snapshot.mjs';

async function fixture(t) {
  const dir = await fs.mkdtemp(join(tmpdir(), 'OpenVN 临时工程 '));
  t.after(() => fs.rm(dir, { recursive: true, force: true, maxRetries: 3 }));
  const gameDir = join(dir, '作品');
  await fs.cp(join(import.meta.dirname, '../fixtures/minimal'), gameDir, { recursive: true });
  return { gameDir, outputDir: join(dir, '输出') };
}

test('dry-run 不写入，缺失分支只阻断运行包，原文按字节保留', async (t) => {
  const options = await fixture(t);
  await build({ ...options, dryRun: true });
  await assert.rejects(fs.access(options.outputDir), { code: 'ENOENT' });

  await fs.unlink(join(options.gameDir, 'scene/right.txt'));
  const result = await build({ ...options, targets: ['project', 'web'] });
  assert.equal(result.status, 'partial');
  assert.equal(result.exitCode, 1);
  assert.equal(result.targets.web.state, 'skipped');
  const missing = result.analysis.diagnostics.find((d) => d.code === 'SCENE_NOT_FOUND');
  assert.equal(missing.resolved, 'scene/right.txt');
  assert.equal(missing.line, 3);
  const original = await fs.readFile(join(options.gameDir, 'scene/start.txt'));
  const exported = await fs.readFile(join(result.output, 'project', gamePath, 'scene/start.txt'));
  assert.deepEqual(exported, original);
  const engine = join(result.output, 'project/packages/engine');
  assert.equal((await read(join(engine, 'package.json'))).name, '@charaorigin/openvn-engine');
  await fs.access(join(engine, 'src/index.ts'));
  await fs.access(join(engine, 'test/integration/session.test.ts'));
  await assert.rejects(fs.access(join(engine, 'dist')), { code: 'ENOENT' });
  const react = join(result.output, 'project/packages/react');
  assert.equal((await read(join(react, 'package.json'))).name, '@charaorigin/openvn-react');
  await fs.access(join(react, 'src/index.ts'));
  await fs.access(join(react, 'test/fixtures/host/index.html'));
  await assert.rejects(fs.access(join(react, 'dist')), { code: 'ENOENT' });
  const integration = join(result.output, 'project/tests/react');
  const integrationFiles = await fs.readdir(join(import.meta.dirname, '../../../../tests/react'));
  for (const file of integrationFiles) {
    if (/\.(?:mts|tsx?|html|json)$/.test(file)) {
      await fs.access(join(integration, file));
    }
  }
  const metadata = await read(join(result.output, 'project/.openvn/project.json'));
  assert.ok(new Ajv().validate(projectSchema, metadata));
  await fs.access(join(result.output, 'project.zip'));
  assert.deepEqual(await fs.readdir(join(options.outputDir, '.work')), []);
});

test('嵌套同名场景和未引用文件保留独立索引', async (t) => {
  const options = await fixture(t);
  await fs.mkdir(join(options.gameDir, 'scene/chapter'));
  await fs.writeFile(join(options.gameDir, 'scene/chapter/start.txt'), '小林:你好！;');
  const result = await inspect(options);
  assert.equal(result.analysis.count, 4);
  const index = await read(join(result.output, 'analysis/scenes/chapter/start.txt.json'));
  assert.ok(new Ajv().validate(sceneSchema, index));
  assert.equal(index.scene.sentenceList[0].startLine, 0);
  assert.equal(index.scene.sentenceList[0].content, '你好！');
});

test('作品中的目录链接在快照阶段被拒绝', async (t) => {
  const options = await fixture(t);
  const loop = join(options.gameDir, 'scene/loop');
  await fs.symlink(options.gameDir, loop, process.platform === 'win32' ? 'junction' : 'dir');
  const result = await inspect(options);
  assert.equal(result.status, 'failed');
  assert.equal(result.tasks[0].code, 'INPUT_LINK');
  assert.equal(result.tasks[1].state, 'skipped');
  assert.deepEqual(result.files, []);
});

test('工作区中的夹具也能被选为外部作品', async (t) => {
  const { outputDir } = await fixture(t);
  const gameDir = join(import.meta.dirname, '../fixtures/minimal');
  const result = await inspect({ outputDir, gameDir });
  assert.equal(result.status, 'succeeded');
  assert.equal(result.analysis.count, 3);
});

test('并发任务使用独立目录，取消其中一个不影响另一个', async (t) => {
  const options = await fixture(t);
  const controller = new AbortController();
  const hooks = {
    signal: controller.signal,
    onProgress(event) {
      if (event.taskId === 'snapshot' && event.state === 'running') {
        controller.abort();
      }
    },
  };
  const [cancelled, finished] = await Promise.all([inspect(options, hooks), inspect(options)]);
  assert.notEqual(cancelled.runId, finished.runId);
  assert.equal(cancelled.exitCode, 130);
  assert.deepEqual(cancelled.files, []);
  assert.equal(finished.status, 'succeeded');
  assert.equal(finished.analysis.count, 3);
  assert.deepEqual(await fs.readdir(join(options.outputDir, '.work')), []);
});
