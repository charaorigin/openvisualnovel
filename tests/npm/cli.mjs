import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

async function withServer(bin, cwd, command, check) {
  const probe = createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address();
  await new Promise(ok => probe.close(ok));
  const url = 'http://127.0.0.1:' + port + '/';
  const child = spawn(process.execPath, [bin, command, '--port', String(port)], {
    cwd, stdio: 'inherit', windowsHide: true,
  });
  const closed = once(child, 'close');
  try {
    for (let i = 0; i < 200 && child.exitCode === null; i++) {
      if (await fetch(url).then(res => res.ok, () => false)) return await check(url);
      await delay(150);
    }
    throw Error('openvn ' + command + ' did not start');
  } finally {
    child.kill();
    await closed;
  }
}

export async function checkPreview(bin, project) {
  const browser = await chromium.launch({
    channel: process.env.OPENVN_BROWSER ?? (existsSync(chromium.executablePath()) ? undefined : 'chrome'),
    args: ['--enable-unsafe-swiftshader'],
  });
  const scene = join(project, 'public/game/scene/start.txt');
  const original = await readFile(scene, 'utf8');
  const errors = [];
  try {
    for (const mode of ['preview', 'dev']) {
      await withServer(bin, project, mode, async url => {
        const page = await browser.newPage();
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', msg => { if (msg.type() === 'error') console.error(msg.text()); });
        const start = page.getByText('开始游戏').filter({ visible: true }).first();
        await page.goto(url);
        await start.click();
        await page.getByText('你再晚来一分钟', { exact: false }).first().waitFor();
        if (mode === 'dev') {
          const reloaded = page.waitForEvent('load');
          await writeFile(scene, original.replace('你再晚来一分钟', '项目热更新成功'));
          await reloaded;
          await start.click();
          await page.getByText('项目热更新成功', { exact: false }).first().waitFor();
        }
        await page.close();
        console.log('Verified openvn', mode);
      });
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await writeFile(scene, original);
  }
}
