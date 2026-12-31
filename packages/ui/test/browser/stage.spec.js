import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/test/fixtures/standalone.html');
  await page.evaluate(async () => {
    const { createDomStage } = await import('/src/stage/createDomStage.js');
    window.catalog = {
      acquireUrl(id) {
        const svg =
          '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><title>' +
          id +
          '</title></svg>';
        const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        return {
          url,
          release() {
            calls.push(id);
            URL.revokeObjectURL(url);
          },
        };
      },
    };
    window.stage = createDomStage(() => catalog);
    window.detach = stage.mount(first);
  });
});

test('立绘按容器和站位等比缩放，背景单独裁切', async ({ page }) => {
  await page.evaluate(() => {
    Object.assign(first.style, { position: 'relative', width: '390px', height: '844px' });
    window.move = (args) =>
      stage.driver.commit({
        bgName: 'bg',
        layers: { 'figure:hero': { content: 'hero', args } },
      });
    move({});
  });
  const image = page.locator('.ovn-figure img');
  const bg = page.locator('.ovn-background img');
  await expect(bg).toHaveCSS('object-fit', 'cover');
  await expect(image).toHaveCSS('object-fit', 'contain');
  await expect(image).toHaveCSS('object-position', '50% 75%');
  await expect(image).toHaveCSS('width', '390px');
  await page.evaluate(() => move({ left: true }));
  await expect(image).toHaveCSS('width', '195px');
  await expect(bg).toHaveCSS('width', '390px');
  await page.evaluate(() => {
    Object.assign(first.style, { width: '844px', height: '390px' });
    move({ right: true });
  });
  await expect(image).toHaveCSS('width', '422px');
  const bounds = await bg.boundingBox();
  expect(await image.boundingBox()).toEqual({ ...bounds, x: bounds.x + 422, width: 422 });
  await page.evaluate(() => move({}));
  await expect(image).toHaveCSS('width', '844px');
  expect(await page.evaluate(() => calls)).toEqual([]);
});

test('慢图与解码失败均不覆盖当前图片，释放每次申请的 URL', async ({ page }) => {
  const result = await page.evaluate(async () => {
    await stage.showTitle(catalog, 'A');
    const current = () => first.querySelector('img');
    const a = current();
    let release;
    const decode = Image.prototype.decode;
    Image.prototype.decode = () =>
      new Promise((resolve) => {
        release = resolve;
      });
    const slow = stage.showTitle(catalog, 'B');
    const kept = a === current();
    Image.prototype.decode = decode;
    await stage.showTitle(catalog, 'C');
    const c = current();
    release();
    await slow;
    Image.prototype.decode = async () => {
      throw Error('invalid image');
    };
    await stage.showTitle(catalog, 'D').catch(() => {});
    const stable = current() === c && c !== a;
    detach();
    stage.driver.dispose();
    return { kept, stable, calls, count: first.childElementCount };
  });
  expect(result).toEqual({
    kept: true,
    stable: true,
    count: 0,
    calls: ['background/B', 'background/A', 'background/D', 'background/C'],
  });
});

test('立绘、表情和位置更新，动画自然结束、跳过、取消与销毁独立结算', async ({ page }) => {
  await page.evaluate(async () => {
    const { commit, start } = stage.driver;
    window.figure = (content) =>
      commit({
        bgName: 'bg',
        layers: { 'figure:hero': { content, args: { left: true } } },
      });
    window.fade = (name, duration = 60000) =>
      start(
        {
          command: 'changeFigure',
          args: { duration, id: 'hero' },
        },
        () => calls.push(name),
      );
    figure('smile');
  });
  const image = page.locator('.ovn-figure img');
  await expect(image).toBeVisible();
  await expect(page.locator('.ovn-figure')).toHaveAttribute('style', /left: 25%/);
  await page.evaluate(() => figure('wink'));
  await expect.poll(() => page.evaluate(() => calls)).toContain('figure/smile');
  await page.evaluate(() => {
    fade('skip');
    stage.skip();
    stage.skip();
    fade('cancel')();
    fade('finish', 10);
  });
  await expect.poll(() => page.evaluate(() => calls)).toContain('finish');
  await page.evaluate(() => {
    stage.driver.commit({ bgName: 'bg', layers: {} });
    fade('exit');
    stage.skip();
    stage.driver.dispose();
  });
  expect(await page.evaluate(() => calls)).toEqual([
    'figure/smile',
    'skip',
    'finish',
    'figure/wink',
    'exit',
    'background/bg',
  ]);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('解码和动画未结束就销毁，不通知继续', async ({ page }) => {
  const result = await page.evaluate(async () => {
    let resolve;
    Image.prototype.decode = () =>
      new Promise((done) => {
        resolve = done;
      });
    const pending = stage.showTitle(catalog, 'title');
    stage.driver.start({ command: 'changeBg', args: { duration: 500 } }, () => calls.push('done'));
    stage.driver.dispose();
    resolve();
    await pending;
    stage.skip();
    return calls;
  });
  expect(result).toEqual(['background/title']);
});
