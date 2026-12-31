import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { plan } from '../../src/pipeline/plan.mjs';
import { checks } from '../../src/config/doctor.mjs';
import { load } from '../../src/config/load.mjs';
import { packContent, verifyPack } from '../../src/targets/content.mjs';
import { validatePlayer } from '../../../openvn/scripts/single-html.mjs';

test('single HTML is independent from the Web build and needs a trusted manifest', () => {
  const tasks = plan(['single-html', 'web', 'project']);
  assert.deepEqual(
    tasks.map((task) => task.id),
    ['snapshot', 'analysis', 'project', 'single-html', 'web-base', 'web'],
  );
  assert.deepEqual(tasks[3].deps, ['analysis']);
  const config = load({ target: 'single-html' });
  const urls = [
    ['./manifest.json', 'error'],
    ['http://cdn.example.org/m', 'error'],
    ['https://cdn.example.org/m', 'ok'],
    ['http://127.0.0.1:4000/m', 'ok'],
  ];
  for (const [url, status] of urls) {
    config.singleHtml.manifestUrl = url;
    const check = checks(config, config.targets).find((item) => item.id === 'MANIFEST_URL');
    assert.equal(check.status, status);
  }
});

test('single HTML rejects adjacent scripts, stylesheets, icons, chunks and CSS files', () => {
  const valid = '<style>body{color:black}</style><script type="module">console.log(1)</script>';
  validatePlayer(valid);
  const externalResources = [
    '<link rel="icon" href="x">',
    '<script src="x"></script>',
    '<link rel="stylesheet" href="x">',
    '<link rel="modulepreload" href="x">',
    '<style>div{background:url(./x)}</style>',
  ];
  for (const tag of externalResources) {
    assert.throws(() => validatePlayer(valid + tag));
  }
});

test('raw and gzip releases round-trip all files and detect changed bytes', async (t) => {
  const { parseManifest } = await import('@charaorigin/openvn-engine');
  const root = await fs.mkdtemp(join(tmpdir(), 'openvn-packs-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const game = join(root, 'game');
  await fs.mkdir(game);
  await fs.writeFile(join(game, '封面 图.webp'), Buffer.from([1, 2, 3]));
  await fs.writeFile(join(game, 'config.txt'), 'Game_name:测试;');
  await fs.writeFile(join(game, 'empty.css'), '');
  const release = await packContent(game, root, 'demo', parseManifest);
  assert.deepEqual(release.packs.map((pack) => pack.codec).sort(), ['gzip', 'raw']);
  assert.equal(release.packs.flatMap((pack) => pack.files).length, 3);
  const dir = join(root, release.base);
  const pack = release.packs[0];
  await fs.appendFile(join(dir, pack.path), 'x');
  await assert.rejects(verifyPack(dir, pack, new Map()), /Invalid pack/);
});
