import { expect, test } from '@playwright/test';

declare global {
  interface Window {
    releaseStyle(): void;
    pendingLoad: Promise<boolean>;
  }
}

test.beforeEach(async ({ page }) => {
  await page.goto('/test/fixtures/host/?mode=legacy');
  await page.waitForFunction(() => typeof window.loadExample === 'function');
  const host = page.locator('#full');
  await host.getByText('开始游戏').click();
  await host.locator('.ovn-textbox').click();
});

for (const [kind, marker] of [
  ['current', '外部组件'],
  ['jsx', 'JSX'],
]) {
  test('external ' + kind + ' actually selects the requested branch', async ({ page }) => {
    await page.evaluate((name) => window.loadExample(name), kind);
    const host = page.locator('#full');
    await host.getByText(marker + ' · 用手电回应').click();
    await expect(host.locator('.ovn-textbox')).toContainText('到家了');
  });
}

test('slow style and metadata cannot overwrite a newer screen', async ({ page }) => {
  const choice = page.locator('#full [data-screen="choose"]');
  await page.evaluate(() => window.loadExample('current'));
  await expect(choice.locator('[data-openvn-screen]')).toHaveAttribute(
    'data-openvn-screen',
    'choose',
  );
  await page.evaluate(() => {
    window.pendingLoad = window.loadExample('slow');
  });
  await page.waitForFunction(() => typeof window.releaseStyle === 'function');
  await expect(choice).toHaveAttribute('data-parts', 'current');
  await page.evaluate(() => window.loadExample('fast'));
  const published = await page.evaluate(() => {
    window.releaseStyle();
    return window.pendingLoad;
  });
  expect(published).toBe(false);
  await expect(choice).toHaveAttribute('data-parts', 'fast');
  await expect(choice.locator('button').first()).toHaveCSS('color', 'rgb(12, 81, 76)');
});

test('failed import keeps a usable screen and render failure restores built-in CSS', async ({
  page,
}) => {
  const choice = page.locator('#full [data-screen="choose"]');
  await expect(page.evaluate(() => window.loadExample('missing'))).rejects.toThrow(
    'Missing template',
  );
  await expect(choice.getByText('用手电回应', { exact: true })).toBeVisible();
  await page.evaluate(() => window.loadExample('current'));
  await expect(page.evaluate(() => window.loadExample('missing'))).rejects.toThrow(
    'Missing template',
  );
  await expect(choice).toHaveAttribute('data-parts', 'current');
  await page.evaluate(() => window.loadExample('broken'));
  await expect(choice.locator('style')).toHaveCount(0);
  await choice.getByText('用手电回应', { exact: true }).click();
  await expect(page.locator('#full')).toContainText('到家了');
});
