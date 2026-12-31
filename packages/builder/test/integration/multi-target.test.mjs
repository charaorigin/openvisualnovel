import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { load } from '../../src/config/load.mjs';
import { run } from '../../src/pipeline/run.mjs';
import { plan } from '../../src/pipeline/plan.mjs';
import { digest, json, manifest } from '../../src/tools/hash.mjs';
import { archive } from '../../src/tools/archive.mjs';
import { describeTransfer, restoreBase } from '../../src/pipeline/transfer.mjs';

async function sample(t, options = {}) {
  const outputDir = await fs.mkdtemp(join(tmpdir(), 'OpenVN multi '));
  t.after(() => fs.rm(outputDir, { recursive: true, force: true }));
  const requested = options.targets ?? ['project', 'web', 'android', 'electron'];
  const c = load({ outputDir, targets: requested });
  c.project.archive = false;
  c.web.archive = false;
  const calls = [];
  const controller = new AbortController();
  const handlers = {
    async snapshot() {},
    async analysis() {},
    async 'web-base'() {
      calls.push('vite');
      if (options.compilerFailure) throw Error('TypeScript');
      return { digest: digest('web') };
    },
  };
  for (const target of requested) {
    handlers[target] = async (ctx, directory) => {
      calls.push(target);
      await fs.mkdir(directory, { recursive: true });
      await fs.writeFile(join(directory, 'file'), target);
      if (options.cancel === target) controller.abort();
    };
  }
  const events = [];
  const result = await run(
    { c, requested, tasks: plan(requested), checks: options.checks ?? [] },
    {
      signal: controller.signal,
      onProgress(event) {
        events.push(event);
      },
    },
    handlers
  );
  assert.equal(events.at(-1).completed, result.tasks.length);
  const checksums = await fs.readFile(join(result.output, 'checksums.sha256'));
  assert.equal(digest(checksums), result.checksumsDigest);
  assert.deepEqual(await fs.readdir(join(outputDir, '.work')), []);
  return { calls, result };
}

test('四目标只编译一次，单独源码导出不编译', async (t) => {
  const all = await sample(t);
  assert.deepEqual(all.calls, ['project', 'vite', 'web', 'android', 'electron']);
  assert.equal(all.result.files.length, 4);
  const source = await sample(t, { targets: ['project'] });
  assert.deepEqual(source.calls, ['project']);
});

test('共享编译失败只交付源码，三个运行目标记录阻断原因', async (t) => {
  const { result } = await sample(t, { compilerFailure: true });
  const diagnostics = JSON.parse(await fs.readFile(join(result.output, 'diagnostics/failures.json'), 'utf8'));
  assert.equal(diagnostics.runId, result.runId);
  assert.equal(diagnostics.failures.find((item) => item.id === 'web-base').message, 'TypeScript');
  assert.equal(result.status, 'partial');
  assert.equal(result.exitCode, 1);
  assert.deepEqual(
    result.files.map((file) => file.path),
    ['project/file']
  );
  for (const id of ['web', 'android', 'electron']) {
    assert.equal(result.targets[id].blockedBy, 'web-base');
  }
});

test('Android SDK 缺失时桌面和网站仍可交付', async (t) => {
  const checks = [{ target: 'android', status: 'error', id: 'ANDROID_SDK_MISSING' }];
  const { calls, result } = await sample(t, { checks });
  assert.deepEqual(calls, ['project', 'vite', 'web', 'electron']);
  assert.equal(result.status, 'partial');
  assert.deepEqual(result.targets.android.artifacts, []);
});

test('取消后保留已交付的结果，不启动下一个宿主', async (t) => {
  const { calls, result } = await sample(t, { cancel: 'web' });
  assert.equal(result.exitCode, 130);
  assert.deepEqual(
    result.files.map((file) => file.path),
    ['project/file']
  );
  assert.deepEqual(calls, ['project', 'vite', 'web']);
  assert.equal(result.targets.android.state, 'cancelled');
});

test('跨 runner 复用校验提交、压缩包和解压文件清单', async (t) => {
  const work = await fs.realpath(await fs.mkdtemp(join(tmpdir(), 'OpenVN transfer ')));
  t.after(() => fs.rm(work, { recursive: true, force: true }));
  const c = load();
  const site = join(work, 'web');
  await fs.mkdir(site);
  await fs.writeFile(join(site, 'index.html'), 'test');
  await archive(site);
  const zip = site + '.zip';
  const base = await manifest(site);
  const descriptor = await describeTransfer(c, 'commit', base.digest, zip);
  const expected = digest(JSON.stringify(descriptor));
  await json(join(work, 'transfer.json'), descriptor);
  const restored = await restoreBase({ work, c }, work, 'commit', expected);
  assert.equal(restored.root, join(work, 'shared-web'));
  assert.equal(restored.digest, base.digest);
  await assert.rejects(restoreBase({ work, c }, work, 'other', expected), /metadata mismatch/);
  await fs.appendFile(zip, 'broken');
  await assert.rejects(restoreBase({ work, c }, work, 'commit', expected), /metadata mismatch/);
});

test('释放输入后仍能使用快照中的原生模板，缺失模板仅阻断对应平台', async (t) => {
  const outputDir = await fs.mkdtemp(join(tmpdir(), 'OpenVN hosts '));
  t.after(() => fs.rm(outputDir, { recursive: true, force: true }));
  const requested = ['web', 'electron', 'android'];
  const c = load({ outputDir, targets: requested });
  c.web.archive = false;
  const result = await run({ c, requested, tasks: plan(requested), checks: [] }, {}, {
    async snapshot(ctx) {
      await json(join(ctx.source, 'packages/builder/templates/android/package.json'), { name: 'snapshot' });
    },
    async analysis() {},
    async 'web-base'(ctx) {
      await fs.mkdir(ctx.paths.sharedWeb);
      return { root: ctx.paths.sharedWeb, digest: digest('web') };
    },
    async web(ctx, directory) {
      await assert.rejects(fs.access(ctx.source), { code: 'ENOENT' });
      const host = join(ctx.work, 'targets/android/host');
      const pkg = JSON.parse(await fs.readFile(join(host, 'package.json'), 'utf8'));
      assert.equal(pkg.name, 'snapshot');
      await json(join(directory, 'site.json'), pkg);
    },
  });
  assert.equal(result.targets.web.state, 'succeeded', JSON.stringify(result.tasks));
  assert.equal(result.tasks.find(task => task.id === 'electron').stage, 'electron-template');
  assert.equal(result.tasks.find(task => task.id === 'android').code, 'WRAPPER');
  assert.deepEqual(result.files.map(file => file.path), ['web/site.json']);
  assert.deepEqual(await fs.readdir(join(outputDir, '.work')), []);
});

