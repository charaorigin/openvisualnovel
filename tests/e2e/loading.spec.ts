import { test, expect } from '../support/assetServer';
import { player, button, reachChoice, finish, fold } from '../support/launchPlayer';

test('尾包未就绪时输入无效，取消和重试使用同一页面', async ({ page, assets }) => {
  assets.setMode('delay');
  await page.goto(player);
  await expect
    .poll(() => assets.requests.some((path) => path.endsWith(assets.last)))
    .toBeTruthy();
  await page.keyboard.press('Enter');
  await expect(button(page, '开始游戏')).toHaveCount(0);
  await button(page, '取消').click();
  await expect(page.getByText('已取消')).toBeVisible();
  assets.release();
  await button(page, '重试').click();
  await expect(button(page, '开始游戏')).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(1);
});

test('校验失败后的手动重试复用有效包，断网后仍能完成剧情', async ({ page, assets, context }) => {
  assets.setMode('corrupt');
  await page.goto(player);
  await expect(page.getByRole('alert')).toContainText('校验资源');
  const good = assets.requests.find((p) => p.endsWith('.pack') && !p.endsWith(assets.last));
  expect(good).toBeTruthy();
  assets.setMode('normal');
  await button(page, '重试').click();
  await expect(button(page, '开始游戏')).toBeVisible();
  expect(assets.requests.filter((path) => path === good)).toHaveLength(1);
  assets.setMode('offline');
  await context.setOffline(true);
  await reachChoice(page);
  await finish(page, fold);
});
