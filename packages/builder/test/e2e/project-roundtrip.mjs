import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

import { build } from '../../src/index.mjs';
import { root } from '../../src/config/load.mjs';
import { gamePath } from '../../src/pipeline/snapshot.mjs';
import { manifest, read } from '../../src/tools/hash.mjs';
import { install, npm, run } from '../../src/tools/process.mjs';
import { extract } from './extract.mjs';

async function waitForText(url, expected, timeout = 30000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const response = await fetch(url, { signal: AbortSignal.timeout(3000) }).catch(() => null);
    if (response?.ok && (await response.text()).includes(expected)) {
      return;
    }
    await delay(250);
  }
  throw Error('等待开发服务器超时 ' + url);
}

async function checkPreview(project, generated) {
  const controller = new AbortController();
  const origin = 'http://127.0.0.1:31743';
  const browser = await chromium.launch({
    channel:
      process.env.OPENVN_BROWSER ??
      (existsSync(chromium.executablePath()) ? undefined : 'chrome'),
    args: ['--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ locale: 'zh-CN' });
  const server = run(project, process.execPath, [npm, 'run', 'dev'], controller.signal, {
    OPENVN_TEST_PORT: '31743',
  });
  page.setDefaultTimeout(15000);
  page.on('pageerror', (error) => console.warn(error.message));
  try {
    await Promise.race([server, waitForText(origin, '正在准备游戏', 90000)]);
    await page.goto(origin, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.getByText('开始游戏', { exact: true }).first().click();
    await page.getByText('你再晚来一分钟').first().waitFor();
    assert.equal(await page.locator('html').getAttribute('data-author-title'), 'ok');
    console.log('已加载作者标题和码头开场对白');

    const scene = 'scene/start.txt';
    await Promise.all([
      page.waitForEvent('load', { timeout: 30000 }),
      fs.appendFile(join(project, gamePath, scene), '\n:开发预览已更新;'),
    ]);
    await waitForText(origin + '/game/' + scene, '开发预览已更新');
    console.log('开发预览已同步场景更新');

    // 运行期间新增同名变体，确认浏览器刷新后使用新作者清单。
    const choice = 'choose/default';
    const newScreen = join(generated, choice);
    const destination = join(project, gamePath, 'template/screens', choice);
    await fs.appendFile(
      join(newScreen, 'index.js'),
      '\ndocument.documentElement.dataset.authorChoice = "ok";\n',
    );
    await fs.mkdir(join(destination, '..'), { recursive: true });
    await fs.rename(newScreen, destination);
    await page
      .locator('html[data-author-choice="ok"]')
      .waitFor({ state: 'attached', timeout: 30000 });
    console.log('开发预览已加载新添加的作者选项界面');
  } catch (error) {
    console.error((await page.locator('body').innerText()).slice(0, 600));
    controller.abort();
    await server.catch((failure) => console.error(failure.message.slice(-1400)));
    throw error;
  } finally {
    controller.abort();
    await server.catch(() => {});
    await browser.close();
  }
}

async function roundTrip(temp) {
  const gameDir = join(temp, '自定义作品');
  await fs.cp(join(root, gamePath), gameDir, { recursive: true });
  const title = 'template/screens/title/default';
  const titleDir = join(gameDir, title);
  await fs.mkdir(titleDir, { recursive: true });
  // 新检出的仓库不含生成的屏幕，测试使用隔离副本生成基准变体。
  const { generateScreens } = await import(
    '../../../openvn/scripts/build-default-template-screens.mjs'
  );
  const generated = join(temp, 'defaults');
  await generateScreens(generated);
  if (!existsSync(join(titleDir, 'index.js'))) {
    await fs.cp(join(generated, 'title/default'), titleDir, { recursive: true });
  }
  await fs.appendFile(
    join(titleDir, 'index.js'),
    '\ndocument.documentElement.dataset.authorTitle = "ok";\n',
  );
  await fs.appendFile(join(titleDir, 'style.scss'), '\n/* 自定义标题样式 */\n');
  await fs.mkdir(join(gameDir, 'scene/番外'));
  await fs.writeFile(join(gameDir, 'scene/番外/start.txt'), '\uFEFF\r\n旁白:你好\\:世界;\r\n');
  const original = await manifest(gameDir);

  const result = await build({ target: 'project', gameDir, outputDir: join(temp, '产物') });
  assert.equal(result.status, 'succeeded', JSON.stringify(result.tasks));
  const project = join(temp, '独立工程 test');
  await extract(join(result.output, 'project.zip'), project);
  assert.deepEqual(await manifest(join(project, gamePath)), original);
  assert.deepEqual(await manifest(project), await manifest(join(result.output, 'project')));
  console.log('ZIP 解包和原始作品字节校验通过');
  await install(project);
  console.log('独立工程 npm ci 通过');
  await checkPreview(project, generated);
  assert.deepEqual(await manifest(join(project, gamePath, title)), await manifest(titleDir));

  const entry = pathToFileURL(join(project, 'packages/builder/src/index.mjs'));
  const exported = await import(entry.href);
  const incremental = await exported.inspect();
  assert.equal(incremental.analysis.reused, result.analysis.count - 1);
  await fs.rename(join(project, '.openvn/index'), join(temp, '初次索引'));
  const rebuilt = await exported.inspect();
  assert.equal(rebuilt.analysis.reused, 0);
  assert.equal(rebuilt.analysis.count, result.analysis.count);
  assert.deepEqual(
    await manifest(join(rebuilt.output, 'analysis')),
    await manifest(join(incremental.output, 'analysis')),
  );
  const again = await exported.build({ target: 'project' });
  const report = await read(join(again.output, 'build-report.json'));
  assert.equal(report.status, 'succeeded');
  assert.ok(
    !report.files.some((file) =>
      /^project\/(node_modules|artifacts|\.openvn\/cache)\//.test(file.path),
    ),
  );
  assert.deepEqual(await manifest(gameDir), original);
  console.log('增量失效、无缓存重建、再次导出和作者文件校验通过');
}

const temp = await fs.realpath(await fs.mkdtemp(join(tmpdir(), 'OpenVN M1 ')));
try {
  await roundTrip(temp);
} finally {
  await fs.rm(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
}
