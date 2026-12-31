import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';
import pkg from '../package.json' with { type: 'json' };

const bin = resolve(import.meta.dirname, '../bin/openvn.mjs');
const template = resolve(import.meta.dirname, '../../openvn');
const cli = (cwd, ...args) => spawnSync(process.execPath, [bin, ...args], {
  cwd, encoding: 'utf8', windowsHide: true,
});
const read = async file => JSON.parse(await readFile(file, 'utf8'));

test('help, version and invalid invocations', () => {
  assert.match(cli(template, '--help').stdout, /openvn init/);
  assert.equal(cli(template, '--version').stdout.trim(), pkg.version);
  for (const args of [['unknown'], ['init'], ['dev', '--port', '70000'], ['build'], ['preview']]) {
    assert.equal(cli(template, ...args).status, 1);
  }
});

test('refuses to write into the template, including nonexistent subdirectories', () => {
  const result = cli(template, 'init', 'nested-test-project');
  assert.match(result.stderr, /模板/);
  assert.equal(existsSync(join(template, 'nested-test-project')), false);
});

test('creates independent projects, protects existing files and keeps save keys separate', async t => {
  const base = await mkdtemp(join(tmpdir(), 'OpenVN CLI '));
  t.after(() => rm(base, { recursive: true, force: true, maxRetries: 3 }));
  const config = 'public/game/config.txt';
  const scene = 'public/game/scene/start.txt';
  const source = await readFile(join(template, scene), 'utf8');
  const first = join(base, '作品 A');
  const created = cli(base, 'init', first);
  assert.equal(created.status, 0, created.stderr);
  const pkg = await read(join(first, 'package.json'));
  assert.equal(pkg.private, true);
  assert.equal(pkg.openvnProject, true);
  assert.equal((await read(join(first, 'public/openvn-engine.json'))).openvnVersion, pkg.templateVersion);
  assert.equal((await read(join(first, 'public/game/template/template.json')))['openvn-version'], pkg.templateVersion);
  for (const path of ['src/main.react.tsx', 'vendor/engine/dist/index.js',
    'vendor/react/dist/index.js', 'vendor/builder/resources/workspace.zip', '.gitignore']) {
    assert.ok(existsSync(join(first, path)), path);
  }
  for (const path of ['node_modules', 'dist', '.openvn', 'test', 'public/content', 'public/game.old']) {
    assert.equal(existsSync(join(first, path)), false, path);
  }
  assert.match(cli(first, 'dev').stderr, /openvn install/);
  const id = (await read(join(first, 'openvn.build.json'))).product.id;
  assert.ok((await readFile(join(first, config), 'utf8')).includes('Game_key:' + id + ';'));
  await writeFile(join(first, scene), 'new story');
  assert.equal(cli(first, 'init', '.').status, 1);
  assert.equal(await readFile(join(first, scene), 'utf8'), 'new story');
  assert.equal(await readFile(join(template, scene), 'utf8'), source);

  const second = join(base, 'second');
  await mkdir(second);
  const another = cli(second, 'create', '.');
  assert.equal(another.status, 0, another.stderr);
  assert.notEqual((await read(join(second, 'openvn.build.json'))).product.id, id);
  assert.equal(await readFile(join(second, scene), 'utf8'), source);
});
