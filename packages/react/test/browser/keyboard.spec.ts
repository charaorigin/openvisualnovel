import { expect, test } from '@playwright/test';

test('IME, Space and Enter remain inside the input request', async ({ page }) => {
  await page.goto('/test/fixtures/host/?mode=input');
  const host = page.locator('#full');
  await host.getByText('开始游戏').click();
  const input = host.getByRole('textbox');
  await expect(input).toBeFocused();
  await input.fill('甲');
  await input.press('Enter');
  await expect(host.getByRole('alert')).toContainText('请输入两个字');
  await input.press('Space');
  await input.dispatchEvent('compositionstart');
  await input.press('Enter');
  await expect(input).toBeVisible();
  await input.dispatchEvent('compositionend');
  await input.fill('小夏');
  await input.press('Enter');
  await expect(host.locator('.ovn-textbox')).toContainText('你好，小夏');
});

test('dialog restores the trigger and auto mode while preserving the pending choice', async ({
  page,
}) => {
  await page.goto('/test/fixtures/host/?mode=dialog');
  const host = page.locator('#full');
  await host.getByText('开始游戏').click();
  await host.locator('.ovn-textbox').click();
  const trigger = host.getByText('弹窗');
  await host.getByRole('button', { name: '操作菜单' }).click();
  await host.getByText('自动').click();
  await trigger.click();
  await expect(host.getByText('确认')).toBeFocused();
  expect(await page.evaluate(() => window.hosts.full.engine.getSnapshot().auto)).toBe(false);
  await page.keyboard.press('Shift+Tab');
  await expect(host.getByText('取消')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(trigger).toBeFocused();
  await expect(host.getByText('自动')).toHaveAttribute('aria-pressed', 'true');
  await expect(host.getByText('用手电回应')).toBeVisible();
});

test('a click settles typing and a second click advances', async ({ page }) => {
  await page.goto('/test/fixtures/host/?mode=slow');
  const host = page.locator('#full');
  await host.getByText('开始游戏').click();
  await host.locator('.ovn-textbox').click();
  await expect(host.locator('.ovn-textbox')).toContainText('山那边亮起一盏灯');
  await expect(host.getByRole('group')).toHaveCount(0);
  await host.locator('.ovn-textbox').click();
  await expect(host.getByRole('group')).toBeVisible();
});
