import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import fs from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { renameOutput } from '../../src/pipeline/publish.mjs';
import { validate } from '../../src/targets/web-base.mjs';
import { root } from '../../src/config/load.mjs';
import { json, manifest, read } from '../../src/tools/hash.mjs';
import { packContent, writeStaticPacks } from '../../src/targets/content.mjs';
import { parseManifest } from '@charaorigin/openvn-engine';
import { runInNewContext } from 'node:vm';

test('缺少入口文件的目录不能交付为网站', async () => {
  const engine = await read(join(root, 'packages/openvn/package.json'));
  await assert.rejects(validate(join(import.meta.dirname, '../fixtures/minimal'), engine), /index.html/);
});

test('静态脚本逐字节保留图片、音频和压缩文本，并拒绝损坏的分包', async (t) => {
  const { directory } = await site(t);
  const game = join(directory, 'game');
  const content = join(directory, 'content');
  const scripts = join(directory, 'scripts');
  await fs.writeFile(join(game, '背景 图.webp'), Buffer.from([0, 255, 128]));
  await fs.writeFile(join(game, '声音.ogg'), Buffer.alloc(70001, 241));
  const { base, packs } = await packContent(game, content, 'demo', parseManifest);
  await writeStaticPacks(content, scripts);
  assert.deepEqual(packs.map((pack) => pack.codec).sort(), ['gzip', 'raw']);
  assert.equal((await fs.readdir(scripts)).length, packs.length);
  for (const pack of packs) {
    const script = await fs.readFile(join(scripts, pack.sha256 + '.js'), 'utf8');
    const currentScript = {};
    runInNewContext(script, { document: { currentScript } });
    const original = await fs.readFile(join(content, base, pack.path));
    assert.deepEqual(Buffer.from(currentScript.openvnPack, 'base64'), original);
  }
  await fs.appendFile(join(content, base, packs[0].path), 'x');
  await assert.rejects(writeStaticPacks(content, join(directory, 'broken')), /Invalid pack/);
});

async function site(t) {
  const directory = await fs.mkdtemp(join(tmpdir(), 'OpenVN site '));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));
  const engine = { version: '2.0.0', templateVersion: '1.0.0' };
  await fs.cp(join(import.meta.dirname, '../fixtures/minimal'), join(directory, 'game'), {
    recursive: true,
  });
  await json(join(directory, 'openvn-engine.json'), { version: engine.version, openvnVersion: engine.templateVersion });
  await json(join(directory, 'manifest.json'), { icons: [] });
  await fs.writeFile(join(directory, 'openvn-host.js'), "window.OPENVN_HOST = 'web';");
  await fs.writeFile(join(directory, 'openvn-serviceworker.js'), '// test');
  await fs.writeFile(join(directory, 'index.html'), '<script src="./openvn-host.js"></script>');
  return { directory, engine };
}

test('站点检查保留空格路径，检查字体大小写和绝对路径', async (t) => {
  const { directory, engine } = await site(t);
  const style = join(directory, 'main.css');
  await fs.writeFile(join(directory, 'New Font.woff2'), 'font');
  await fs.writeFile(style, 'body { src: url("./New%20Font.woff2") }');
  await validate(directory, engine);
  await fs.writeFile(style, 'body { src: url("./new%20Font.woff2") }');
  await assert.rejects(validate(directory, engine), /Missing asset/);
  await fs.writeFile(style, 'body { src: url("/New%20Font.woff2") }');
  await assert.rejects(validate(directory, engine), /Non-relative asset/);
});

test('站点拒绝私有索引、构建机路径和被覆盖的原作', async (t) => {
  const { directory, engine } = await site(t);
  const staged = await manifest(directory);
  const file = join(directory, 'app.js');
  await fs.writeFile(file, JSON.stringify(directory));
  await assert.rejects(validate(directory, engine), /Local build path/);
  await fs.unlink(file);
  await json(join(directory, '.openvn/index.json'), {});
  await assert.rejects(validate(directory, engine), /Private file/);
  await fs.appendFile(join(directory, 'game/config.txt'), 'Game_name:changed;');
  await assert.rejects(validate(directory, engine, undefined, staged), /Public file changed/);
});

test('发布冲突保留上一次交付内容', async (t) => {
  const { directory } = await site(t);
  const previous = join(directory, 'index.html');
  const before = await fs.readFile(previous);
  await assert.rejects(renameOutput(join(directory, 'manifest.json'), previous), {
    code: 'ALREADY_EXISTS',
  });
  assert.deepEqual(await fs.readFile(previous), before);
});

test('引擎版本和模板版本分别校验，缺少模板版本时拒绝构建', async (t) => {
  const { directory, engine } = await site(t);
  const file = join(directory, 'openvn-engine.json');
  const check = async (metadata) => {
    await json(file, { version: engine.version, ...metadata });
    await validate(directory, engine);
  };
  await check({ openvnVersion: '1.0.0' });
  for (const openvnVersion of [undefined, null, '', '2.0.0']) {
    await assert.rejects(check({ openvnVersion }), /Template version mismatch/);
  }
  await assert.rejects(check({ version: '1.0.0', openvnVersion: '1.0.0' }), /Engine version mismatch/);
});
