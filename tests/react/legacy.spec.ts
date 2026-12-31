import { expect, test } from '@playwright/test';
import { openChoice, requestId } from './game';

test.beforeEach(async ({ page }) => {
  await openChoice(page, 'legacy');
  await page.waitForFunction(() => typeof window.loadChoices === 'function');
});

for (const version of ['1.0.0', 'api']) {
  test(
    'legacy ' + version + ' callback cannot answer a restored request',
    async ({ page }) => {
      const loaded = await page.evaluate((value) => window.loadChoices(value), version);
      expect(loaded).toBe(true);
      const id = await requestId(page);
      await page.evaluate(() => window.full.engine.save(0));
      const choices = page.locator('[data-openvn-screen="choose"]');
      await choices.getByText('外部选择 · 用手电回应').click();
      await expect(page.locator('.ovn-textbox')).toContainText('到家了');
      await page.evaluate(() => window.full.engine.load(0));
      await expect(choices).toBeVisible();
      const restored = await requestId(page);
      expect(restored).not.toBe(id);
      expect(await page.evaluate(() => window.savedSelection!('1'))).toBe(false);
      expect(await requestId(page)).toBe(restored);
      await choices.getByText('外部选择 · 去山坡上找她').click();
      await expect(page.locator('.ovn-textbox')).toContainText('跑到坡顶');
    },
  );
}

test('failed replacements preserve the live choice and restore built-in controls', async ({
  page,
}) => {
  const id = await requestId(page);
  await page.evaluate(() => window.loadChoices('1.0.0'));
  await expect(page.evaluate(() => window.loadChoices('missing'))).rejects.toThrow(
    'Missing choices',
  );
  const choice = page.locator('[data-screen="choose"]');
  await expect(choice.locator('button').first()).toHaveCSS('color', 'rgb(12, 81, 76)');
  await page.evaluate(() => window.loadChoices('broken'));
  await expect(choice.locator('style')).toHaveCount(0);
  expect(await requestId(page)).toBe(id);
  await choice.getByText('用手电回应', { exact: true }).click();
  await expect(page.locator('.ovn-textbox')).toContainText('到家了');
});
