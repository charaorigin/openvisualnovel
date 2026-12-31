import { expect, type Page } from '@playwright/test';

export async function startGame(page: Page, mode = 'story') {
  await page.goto('/?mode=' + mode);
  await page.waitForFunction(() => Boolean(window.full));
  const host = page.locator('#full');
  await host.getByRole('button', { name: '开始游戏' }).click();
  const scene = await page.evaluate(() => window.full.engine.getSnapshot().sceneId);
  expect(scene).toBe('start.txt');
  return host;
}

export async function openChoice(page: Page, mode = 'story') {
  const host = await startGame(page, mode);
  await host.locator('.ovn-textbox').click();
  await expect(host.locator('[data-screen="choose"]')).toBeVisible();
  return host;
}

export function requestId(page: Page) {
  return page.evaluate(() => window.full.engine.getSnapshot().choice?.requestId);
}
