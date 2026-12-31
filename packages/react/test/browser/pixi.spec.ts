import { expect, test } from '@playwright/test';
import type { PixiStage } from '@charaorigin/openvn-react/pixi';

declare global {
  interface Window {
    pixiStage: PixiStage;
    disposePixi(): { acquired: string[]; released: string[] };
  }
}

test('舞台横竖切换时仅裁切背景，同一立绘可在居中和左右站位间切换', async ({ page }) => {
  await page.goto('/test/fixtures/pixi/');
  await expect(page.locator('body > img')).toBeVisible();
  const host = page.locator('#host');
  const canvas = host.locator('canvas');
  const move = (side: string) =>
    page.evaluate((side) => {
      window.pixiStage.driver.commit({
        bgName: 'title.svg',
        layers: {
          'figure:left': { command: 'changeFigure', content: 'hero.svg', args: { [side]: true } },
        },
      });
    }, side);
  const sample = () =>
    page.evaluate(async () => {
      const image = new Image();
      image.src = await window.pixiStage.thumbnail();
      await image.decode();
      const context = document.createElement('canvas').getContext('2d')!;
      context.drawImage(image, 0, 0);
      return [
        [122, 10],
        [122, 55],
        [122, 105],
        [198, 105],
      ].map(([x, y]) => {
        const [r, g, b] = context.getImageData(x, y, 1, 1).data;
        return r > 200 ? 'figure' : g > 100 && g > b ? 'bg' : 'other';
      });
    });
  await move('center');
  await host.evaluate((el) => Object.assign(el.style, { width: '400px', height: '800px' }));
  await expect(canvas).toHaveAttribute('width', '540');
  // In a 320x180 preview the stage spans x=115..205 and the 3:4 figure y=45..165.
  await expect.poll(sample).toEqual(['bg', 'figure', 'figure', 'figure']);
  await move('left');
  expect(await sample()).toEqual(['bg', 'bg', 'figure', 'bg']);
  await move('right');
  expect(await sample()).toEqual(['bg', 'bg', 'bg', 'figure']);
  await host.evaluate((el) => Object.assign(el.style, { width: '640px', height: '360px' }));
  await expect(canvas).toHaveAttribute('width', '1920');
  expect(await sample()).toEqual(['bg', 'bg', 'bg', 'figure']);
  expect((await page.evaluate(() => window.disposePixi())).acquired).toHaveLength(3);
});

test('React 严格模式下只挂载一个画布，取消和卸载分别释放对应素材', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/test/fixtures/pixi/');
  const stage = page.locator('.ovn-stage');
  await expect(stage.locator('canvas')).toHaveCount(1);
  await expect(stage.locator('.ovn-pixi-intro')).toHaveText('第一幕\n雨夜');
  const thumbnail = page.locator('body > img');
  await expect(thumbnail).toBeVisible();
  const pixel = await thumbnail.evaluate((image: HTMLImageElement) => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0);
    return Array.from(context.getImageData(160, 90, 1, 1).data);
  });
  expect(pixel[1]).toBeGreaterThan(90);
  const { acquired, released } = await page.evaluate(() => window.disposePixi());
  expect(acquired).toEqual(['background/cancelled.svg', 'background/title.svg', 'figure/hero.svg']);
  expect(released).toEqual(acquired);
  await expect(page.locator('canvas')).toHaveCount(0);
  expect(errors).toEqual([]);
});
