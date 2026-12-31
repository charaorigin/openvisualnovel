import { expect, test } from '@playwright/test';
import { openChoice, requestId, startGame } from './game';

test('offers language selection only on the title screen and plays the chosen script', async ({
  page,
}) => {
  await page.goto('/?mode=language');
  const host = page.locator('#full');
  const selector = host.getByRole('combobox');
  await expect(host.locator('select')).toHaveCount(0);
  await selector.click();
  await expect(host.getByRole('listbox')).toHaveCSS('backdrop-filter', /blur/);
  await selector.press('Escape');
  await expect(selector).toHaveAttribute('aria-expanded', 'false');
  await selector.press('End');
  await selector.press('Enter');
  await host.getByRole('button', { name: 'Start' }).click();
  await expect(selector).toHaveCount(0);
  await host.getByRole('button', { name: 'Controls' }).click();
  await expect(host.getByText('Quick save')).toBeVisible();
  const textbox = host.locator('.ovn-textbox');
  await expect(textbox).toContainText('beyond the hill');
  await textbox.click();
  await host.getByText('Climb the hill').click();
  await expect(textbox).toContainText('My sister');
  await textbox.click();
  await expect(textbox).toHaveCount(0);
  await expect(selector).toHaveCount(0);
});

test('two real sessions isolate pending choices and disposal', async ({ page }) => {
  const host = await openChoice(page, 'dual');
  const id = await requestId(page);
  const minimal = page.locator('#minimal');
  await minimal.locator('.ovn-textbox').click();
  await expect(minimal.locator('[data-variant="cards"]')).toBeVisible();
  await minimal.getByText('去山坡上找她').click();
  await expect(minimal.locator('.ovn-textbox')).toContainText('跑到坡顶');
  await page.evaluate(() => window.minimal!.dispose());
  expect(await requestId(page)).toBe(id);
  await host.getByText('用手电回应').press('Enter');
  await expect(host.locator('.ovn-textbox')).toContainText('到家了');
});

test('closing a dialog resumes automatic playback without consuming the choice', async ({
  page,
}) => {
  const host = await openChoice(page, 'dialog');
  const id = await requestId(page);
  await host.getByRole('button', { name: '操作菜单' }).click();
  await host.getByText('自动').click();
  await host.getByText('弹窗').click();
  await expect(host.getByText('确认')).toBeFocused();
  expect(await page.evaluate(() => window.full.engine.getSnapshot().auto)).toBe(false);
  await page.keyboard.press('Escape');
  await expect(host.getByText('弹窗')).toBeFocused();
  expect(await page.evaluate(() => window.full.engine.getSnapshot().auto)).toBe(true);
  expect(await requestId(page)).toBe(id);
});

test('input composition and validation preserve the original engine request', async ({
  page,
}) => {
  const host = await startGame(page, 'input');
  const input = host.getByRole('textbox');
  const id = await page.evaluate(() => window.full.engine.getSnapshot().input!.requestId);
  await input.fill('甲');
  await input.press('Enter');
  await expect(host.getByRole('alert')).toContainText('请输入两个字');
  await input.press('Space');
  await input.dispatchEvent('compositionstart');
  await input.press('Enter');
  expect(await page.evaluate(() => window.full.engine.getSnapshot().input?.requestId)).toBe(id);
  await input.dispatchEvent('compositionend');
  await input.fill('小夏');
  await input.press('Enter');
  await expect(host.locator('.ovn-textbox')).toContainText('你好，小夏');
  expect(await page.evaluate(() => window.full.engine.getSnapshot().input)).toBeNull();
});

test('settling a text performance leaves the next command pending until the second click', async ({
  page,
}) => {
  const host = await startGame(page, 'slow');
  const textbox = host.locator('.ovn-textbox');
  expect(await page.evaluate(() => window.full.engine.getSnapshot().performing)).toBe(true);
  await textbox.click();
  await expect(textbox).toContainText('山那边亮起一盏灯');
  expect(await page.evaluate(() => window.full.engine.getSnapshot().performing)).toBe(false);
  expect(await requestId(page)).toBeUndefined();
  await textbox.click();
  await expect(host.getByText('用手电回应')).toBeVisible();
});
