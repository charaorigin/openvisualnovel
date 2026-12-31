import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { serve } from './server.mjs';

let browser;
let server;

before(async () => {
  const options = existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' };
  browser = await chromium.launch(options);
  server = await serve();
});

after(async () => {
  await browser?.close();
  await server?.close();
});

async function visit(t, fault) {
  server.publish('r1', fault);
  const page = await browser.newPage();
  t.after(async () => {
    try {
      await page.evaluate(() => window.engine?.dispose());
    } finally {
      await page.close();
    }
  });
  await page.goto(server.url);
  await page.waitForFunction(() => !!window.openGame, null, { timeout: 5000 });
  return page;
}

test('loads UTF-8 by byte offset and plays both branches from the same offline save', async (t) => {
  const page = await visit(t);
  const result = await page.evaluate(() => openGame());
  assert.equal(result.phase, 'ready');
  assert.equal(result.gamePhase, 'title');
  assert.deepEqual(
    [...new Set(result.phases)],
    ['manifest', 'cache', 'download', 'verify', 'unpack', 'mount', 'initialize', 'ready'],
  );
  assert.deepEqual(server.requests, ['manifest', 'settings.pack', 'story.pack', 'cover.pack']);
  await page.context().setOffline(true);
  const story = await page.evaluate(async () => {
    const info = await engine.resources.readJson('info.json');
    await engine.start();
    engine.advance();
    const first = engine.getSnapshot().choice;
    await engine.save(0);
    engine.choose(first.requestId, '1');
    const signal = engine.getSnapshot().dialog[0];
    await engine.load(0);
    const second = engine.getSnapshot().choice;
    const stale = engine.choose(first.requestId, '1');
    engine.choose(second.requestId, '2');
    const hill = engine.getSnapshot().dialog[0];
    engine.advance();
    return { info, signal, stale, hill, phase: engine.getSnapshot().phase };
  });
  assert.equal(story.info.title, '灯塔');
  assert.match(story.signal, /到家了/);
  assert.match(story.hill, /坡顶/);
  assert.equal(story.stale, false);
  assert.equal(story.phase, 'ended');
});

test('reuses unchanged packs and fetches incomplete packs again', async (t) => {
  const page = await visit(t);
  await page.evaluate(() => openGame());
  server.publish('r1');
  const warm = await page.evaluate(() => openGame());
  assert.equal(warm.phase, 'ready');
  assert.equal(warm.phases.includes('download'), false);
  assert.deepEqual(server.requests, ['manifest']);

  server.publish('r2');
  await page.evaluate(() => openGame());
  assert.equal(await page.evaluate(() => engine.resources.readText('cover.txt')), '封面 r2');
  assert.deepEqual(server.requests, ['manifest', 'cover.pack']);
  assert.equal(await page.evaluate(() => activeRelease()), 'r2');

  await page.evaluate(() => removeCachedFile());
  server.publish('r2');
  assert.equal((await page.evaluate(() => openGame())).phase, 'ready');
  assert.deepEqual(server.requests, ['manifest', 'story.pack']);
});

for (const [fault, stage] of [
  ['digest', 'verify'],
  ['truncated', 'unpack'],
  ['overflow', 'unpack'],
]) {
  test('preserves active version on ' + fault, async (t) => {
    const page = await visit(t);
    await page.evaluate(() => openGame());
    server.publish('r2', fault);
    const failed = await page.evaluate(() => openGame());
    assert.equal(failed.phase, 'error');
    assert.equal(failed.error.at, stage);
    assert.equal(failed.packId, 'story');
    assert.equal(failed.mounted, false);
    assert.equal(failed.gamePhase, 'idle');
    assert.equal(await page.evaluate(() => activeRelease()), 'r1');
  });
}

test('reports simulated quota exhaustion without switching versions', async (t) => {
  const page = await visit(t);
  await page.evaluate(() => openGame());
  server.publish('r2');
  const failed = await page.evaluate(() => openGame({ quotaFailure: true }));
  assert.equal(failed.error.at, 'cache');
  assert.match(failed.error.message, /QuotaExceededError/);
  assert.equal(failed.mounted, false);
  assert.equal(await page.evaluate(() => activeRelease()), 'r1');
});

test('recovers from a broken HTTP stream and offline retry', async (t) => {
  const page = await visit(t, 'disconnect');
  const failed = await page.evaluate(() => openGame());
  assert.equal(failed.error.at, 'download');
  assert.equal(failed.packId, 'cover');
  await page.context().setOffline(true);
  await assert.rejects(page.evaluate(() => engine.bootState.retry()));
  await page.context().setOffline(false);
  server.requests.length = 0;
  await page.evaluate(() => engine.bootState.retry());
  assert.deepEqual(server.requests, ['manifest', 'cover.pack']);
  assert.equal(await page.evaluate(() => engine.bootState.getSnapshot().phase), 'ready');
});

test('cancels the native decoder without publishing a partial index', async (t) => {
  const page = await visit(t);
  const result = await page.evaluate(() => openGame({ cancelUnpack: true }));
  assert.equal(result.phase, 'cancelled');
  assert.equal(result.mounted, false);
  assert.equal(await page.evaluate(() => activeRelease()), undefined);
  await page.evaluate(() => engine.bootState.retry());
  assert.equal(await page.evaluate(() => activeRelease()), 'r1');
});

test('shares Blob URLs and revokes them on final release or disposal', async (t) => {
  const page = await visit(t);
  await page.evaluate(() => openGame());
  const checks = await page.evaluate(async () => {
    async function readable(url) {
      try {
        return await (await fetch(url)).text();
      } catch {
        return null;
      }
    }
    const a = engine.resources.acquireUrl('cover.txt');
    const b = engine.resources.acquireUrl('cover.txt');
    a.release();
    a.release();
    const retained = await readable(b.url);
    b.release();
    const released = await readable(a.url);
    const c = engine.resources.acquireUrl('cover.txt');
    await engine.dispose();
    return { shared: a.url === b.url, retained, released, closed: await readable(c.url) };
  });
  assert.deepEqual(checks, { shared: true, retained: '封面 r1', released: null, closed: null });
});

test('holds the title and all player actions until the final pack arrives', async (t) => {
  const page = await visit(t);
  let deliver;
  const gate = new Promise((resolve) => {
    deliver = resolve;
  });
  await page.route('**/cover.pack', async (route) => {
    await gate;
    await route.continue();
  });
  const request = page.waitForRequest('**/cover.pack');
  const boot = page.evaluate(() => openGame());
  await request;
  try {
    const current = await page.evaluate(() => {
      engine.advance();
      engine.setAuto(true);
      engine.setFast(true);
      return engine.getSnapshot();
    });
    assert.equal(current.phase, 'idle');
    assert.equal(current.fast, false);
    await assert.rejects(
      page.evaluate(() => engine.start()),
      /not ready/,
    );
    await assert.rejects(
      page.evaluate(() => engine.save(1)),
      /NOT_READY/,
    );
    assert.equal(await page.evaluate(() => activeRelease()), undefined);
  } finally {
    deliver();
  }
  assert.equal((await boot).phase, 'ready');
});
