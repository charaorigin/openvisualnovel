import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { chromium } from 'playwright';
import { createHash, X509Certificate } from 'node:crypto';
import { manifest, json, read } from '../../src/tools/hash.mjs';
import { root } from '../../src/config/load.mjs';
import { extract } from './extract.mjs';
import { certificate, serve } from './site.mjs';

if (!process.argv[2]) {
  throw Error('请指定包含 web、web.zip 和 build-report.json 的构建目录');
}
const output = resolve(process.argv[2]);
const report = await read(join(output, 'build-report.json'));
const results = join(root, 'artifacts/preview', report.runId);
const temp = await fs.realpath(await fs.mkdtemp(join(tmpdir(), 'OpenVN Web ')));
const logs = [];
let browser;
let tls;

async function openBrowser() {
  const args = ['--enable-unsafe-swiftshader', '--no-proxy-server'];
  if (process.argv[3]) {
    tls = await certificate(temp);
    const publicKey = new X509Certificate(tls.cert).publicKey.export({
      type: 'spki',
      format: 'der',
    });
    const fingerprint = createHash('sha256').update(publicKey).digest('base64');
    args.push('--host-resolver-rules=MAP openvn.test 127.0.0.1');
    args.push('--ignore-certificate-errors-spki-list=' + fingerprint);
  }
  return chromium.launch({
    channel:
      process.env.OPENVN_BROWSER ??
      (existsSync(chromium.executablePath()) ? undefined : 'chrome'),
    args,
  });
}

function text(page, value) {
  return page.getByText(value, { exact: true }).filter({ visible: true }).first();
}

async function enter(page, url) {
  await page.goto(url, { waitUntil: 'domcontentloaded' });

  await text(page, '开始游戏').waitFor();
}

async function start(page, url) {
  await enter(page, url);
  await text(page, '开始游戏').click();
  await page.getByText('你再晚来一分钟').first().waitFor();
}

async function advance(page, next) {
  // 打字动画中第一次回车只会显示完整句子。
  const target = page.getByText(next).filter({ visible: true }).first();
  for (let attempt = 0; attempt < 3; attempt++) {
    if (await target.isVisible()) {
      return;
    }
    await page.keyboard.press('Enter');
    const reached = await target.waitFor({ timeout: 1500 }).then(
      () => true,
      () => false,
    );
    if (reached) {
      return;
    }
  }
  await target.waitFor();
}

async function story(page, choice) {
  await text(page, '快进').click();
  await text(page, choice).waitFor();
  await text(page, '快进').click();
  await text(page, choice).click();
  const reply = choice === '朝灯塔闪三下手电' ? '连按三下开关' : '船底藏着半个蓝色邮戳';
  await page.getByText(reply).first().waitFor();
}

async function persistence(page, url) {
  await start(page, url);
  await page.getByRole('button', { name: '操作菜单' }).click();
  await text(page, '保存').click();
  const slot = page.getByRole('button', { name: /^01/ }).first();
  await slot.click();
  await slot
    .getByText(/你再晚来一分钟/)
    .first()
    .waitFor();
  await text(page, '关闭').click();
  // 菜单关闭时焦点回到操作菜单按钮，回车会再次打开菜单。
  await page.getByRole('button', { name: /你再晚来一分钟/ }).focus();
  await advance(page, '最后一班渡船');
  await page.getByRole('button', { name: '操作菜单' }).click();
  await text(page, '快存').click();
  await page.getByRole('button', { name: '操作菜单' }).click();
  await text(page, '流程图').click();
  await page.getByRole('button').filter({ hasText: '渡船码头' }).waitFor();
  await page.screenshot({ path: join(results, 'flowchart.png') });

  // 同一浏览器上下文重新加载，先验证继续游戏，再验证独立手动档。
  await enter(page, url);
  await text(page, '继续游戏').click();
  await page.getByText('你再晚来一分钟').first().waitFor();
  await page.getByRole('button', { name: '操作菜单' }).click();
  await text(page, '快读').click();
  await page.getByText('最后一班渡船').first().waitFor();
  await page.getByRole('button', { name: '操作菜单' }).click();
  await text(page, '读取').click();
  await slot
    .getByText(/你再晚来一分钟/)
    .first()
    .waitFor();
  await slot.click();
  await slot.waitFor({ state: 'hidden' });
  await page.getByText('你再晚来一分钟').first().waitFor();
  await page.getByRole('button', { name: '操作菜单' }).click();
  await text(page, '流程图').click();
  await page.getByRole('button').filter({ hasText: '渡船码头' }).waitFor();
  await text(page, '关闭').click();
}

async function verifyHttp(request, url) {
  for (const [path, type, expected] of [
    ['', 'text/html', '正在准备游戏'],
    ['game/config.txt', 'text/plain', 'Game_key:'],
    ['game/scene/start.txt', 'text/plain', 'changeBg:pier.webp'],
    ['openvn-host.js', 'text/javascript', 'OPENVN_HOST'],
  ]) {
    const response = await request.get(url + path);
    assert.equal(response.status(), 200);
    assert.ok(response.headers()['content-type'].startsWith(type));
    assert.ok((await response.text()).includes(expected));
  }
  assert.equal((await request.get(url + 'game/missing.txt')).status(), 404);
}

async function scenario(site, name, action) {
  const context = await browser.newContext({ locale: 'zh-CN' });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const record = { name, errors: [], requests: [], sockets: [], console: [] };
  // 允许本地测试来源，拦截出站请求，验证游戏不依赖外部网络。
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (!url.startsWith('http') || url.startsWith(site.url)) {
      return route.continue();
    }
    record.errors.push('Unexpected request: ' + url);
    return route.abort();
  });
  logs.push(record);
  page.on('console', (message) =>
    record.console.push(message.type() + ' ' + message.text().slice(0, 300)),
  );
  page.on('pageerror', (error) => record.errors.push(error.message));
  page.on('websocket', (socket) => record.sockets.push(socket.url()));
  page.on('response', (response) => {
    const url = response.url();
    if (!url.startsWith('http')) {
      return;
    }
    const path = new URL(url).pathname;
    record.requests.push({
      path,
      status: response.status(),
      type: response.headers()['content-type'],
    });
    if (response.status() >= 400 || !url.startsWith(site.url)) {
      record.errors.push(response.status() + ' ' + url);
    }
  });
  page.on('requestfailed', (request) => {
    const reason = request.failure()?.errorText;
    if (reason !== 'net::ERR_ABORTED') {
      record.errors.push(reason + ' ' + request.url());
    }
  });
  try {
    await action(page);
    assert.ok(record.requests.some((request) => request.path.endsWith('/content/manifest.json')));
    assert.ok(record.requests.some((request) => request.path.endsWith('.pack')));
    assert.ok(!record.requests.some((request) => request.path.includes('/screens/')));
    assert.deepEqual(record.errors, []);
    assert.deepEqual(record.sockets, []);
    console.log(name, '通过');
  } catch (error) {
    console.error(
      name,
      (await page.locator('body').innerText()).slice(0, 550),
      record.errors.slice(0, 6),
    );
    throw error;
  } finally {
    await page.screenshot({ path: join(results, name + '.png') }).catch(() => {});
    await context.close();
  }
}

async function updateTest(first, second) {
  const secondReport = await read(join(second, 'build-report.json'));
  const secondWeb = join(temp, '更新站点');
  await extract(join(second, 'web.zip'), secondWeb);
  assert.equal((await manifest(secondWeb)).digest, secondReport.webDigest);
  const site = await serve(first, '/games/demo/', tls);
  try {
    await scenario(site, 'update', async (page) => {
      await start(page, site.url);
      const script = page.locator('script[type="module"][src]').first();
      const oldBundle = await script.getAttribute('src');
      await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
      await page.reload();
      await page.waitForFunction(async () => {
        const bundle = document.querySelector('script[type="module"][src]');
        return bundle && Boolean(await caches.match(bundle.src));
      });

      site.replace(secondWeb);
      await page.reload();
      await text(page, '第二版开始').click();
      assert.equal(
        await page.locator('meta[name="build-test"]').getAttribute('content'),
        'second',
      );
      assert.notEqual(await script.getAttribute('src'), oldBundle);
      assert.equal(await page.locator('html').getAttribute('data-edition'), 'second');
      await page.getByText('雨后的第二版').first().waitFor();
      const manifest = await (await page.request.get(site.url + 'content/manifest.json')).json();
      assert.ok(
        manifest.packs.some((pack) =>
          pack.files.some((file) => file.id === 'background/更新 背景.svg'),
        ),
      );
      await page.locator('canvas').waitFor();
    });
  } finally {
    site.close();
  }
}

async function externalGame(directory) {
  const web = join(directory, 'web');
  const external = await read(join(directory, 'build-report.json'));
  assert.equal((await manifest(web)).digest, external.webDigest);
  assert.deepEqual(external.requested, ['web']);
  await assert.rejects(fs.access(join(web, 'game/background/pier.webp')), { code: 'ENOENT' });
  const site = await serve(web, '/games/fork/');
  try {
    await scenario(site, 'external', async (page) => {
      await enter(page, site.url);
      assert.equal(await page.title(), '岔路');
      await text(page, '开始游戏').click();
      await page.getByText('天快黑了').first().waitFor();
      await advance(page, '走哪条路');
      await advance(page, '向左');
      await text(page, '向右').click();
      await page.getByText('看到了海').first().waitFor();
    });
  } finally {
    site.close();
  }
}

async function preview() {
  const web = join(output, 'web');
  const unpacked = join(temp, '解压站点');
  const original = await manifest(web);
  assert.equal(original.digest, report.webDigest);
  await json(join(results, 'site.json'), original);
  await extract(join(output, 'web.zip'), unpacked);
  assert.deepEqual(await manifest(unpacked), original);
  if (process.argv[3]) {
    await updateTest(web, resolve(process.argv[3]));
  }
  if (process.argv[4]) {
    await externalGame(resolve(process.argv[4]));
  }

  for (const [directory, prefix, name, choice] of [
    [web, '/', 'root', '朝灯塔闪三下手电'],
    [unpacked, '/games/demo/', 'nested', '把信折回纸船的样子'],
  ]) {
    const site = await serve(directory, prefix);
    try {
      await scenario(site, name, async (page) => {
        await verifyHttp(page.request, site.url);
        await start(page, site.url);
        await story(page, choice);
      });
      if (name === 'nested') {
        await scenario(site, 'storage', (page) => persistence(page, site.url));
        await scenario(site, 'features', async (page) => {
          await start(page, site.url);
          await text(page, '快进').click();
          await text(page, '把信折回纸船的样子').click();
          await text(page, '打开蓝戳抽屉').click();
          await text(page, '看窗框上的刻痕').waitFor();
          assert.equal(await text(page, '打开蓝戳抽屉').count(), 0);
        });
      }
    } finally {
      site.close();
    }
  }
}

try {
  browser = await openBrowser();
  await preview();
} finally {
  await browser?.close();
  await fs.rm(temp, { recursive: true, force: true, maxRetries: 3 });
  await json(join(results, 'browser.json'), logs);
}
