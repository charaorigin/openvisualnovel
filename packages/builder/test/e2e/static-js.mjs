import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { extract } from './extract.mjs';
import { manifest, read } from '../../src/tools/hash.mjs';

if (!process.argv[2]) throw Error('请指定灯塔来信静态 JS 构建目录');
const output = resolve(process.argv[2]);
const report = await read(join(output, 'build-report.json'));
const temp = await fs.mkdtemp(join(tmpdir(), 'OpenVN offline '));
const directory = join(temp, '离线 游戏');
let browser;
try {
  await extract(join(output, 'web.zip'), directory);
  const { digest, files } = await manifest(directory);
  assert.equal(digest, report.webDigest);
  assert.ok(files.length > 1);
  for (const { path } of files) {
    assert.match(path, /^(index\.html|content\/[a-f0-9]{64}\.js)$/);
  }
  browser = await chromium.launch({
    channel: process.env.OPENVN_BROWSER ?? (existsSync(chromium.executablePath()) ? undefined : 'chrome'),
    args: ['--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ offline: true, locale: 'zh-CN' });
  page.setDefaultTimeout(12000);
  const requests = new Set();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (!/^(blob|data):/.test(request.url())) requests.add(request.url());
  });
  const url = (path) => pathToFileURL(join(directory, path)).href;
  const button = (name) => page.getByText(name, { exact: true }).first();
  const firstLine = page.getByText('你再晚来一分钟').first();
  await page.goto(url('index.html'));
  await button('开始游戏').click();
  await firstLine.waitFor();
  await page.locator('canvas').first().waitFor();
  await page.getByRole('button', { name: '操作菜单' }).click();
  await button('保存').click();
  const slot = page.getByRole('button', { name: /^01/ }).first();
  await slot.click();
  await slot.getByText(/你再晚来一分钟/).first().waitFor();
  await page.reload();
  await button('继续游戏').click();
  await firstLine.waitFor();
  assert.deepEqual(requests, new Set(files.map(({ path }) => url(path))));
  assert.deepEqual(errors, []);

  // Start with a fresh IndexedDB so cached data cannot mask a damaged script.
  const pack = join(directory, files.find(({ path }) => path.endsWith('.js')).path);
  const original = await fs.readFile(pack, 'utf8');
  const damaged = original.replace(/="(.)/, (_, first) => first === 'A' ? '="B' : '="A');
  assert.ok(damaged !== original);
  await fs.writeFile(pack, damaged);
  const fresh = await browser.newPage({ offline: true, locale: 'zh-CN' });
  fresh.setDefaultTimeout(12000);
  await fresh.goto(url('index.html'));
  const retry = fresh.getByText('重试', { exact: true });
  await retry.waitFor();
  await fs.writeFile(pack, original);
  await retry.click();
  await fresh.getByText('开始游戏', { exact: true }).first().waitFor();
  console.log('静态 JS 解压、离线启动、剧情、读档与损坏恢复通过');
} finally {
  await browser?.close();
  await fs.rm(temp, { recursive: true, force: true, maxRetries: 3 });
}
