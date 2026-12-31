import { test, expect } from '@playwright/test';

test('语言选择器只展示传入的选项，支持动态更新、禁用和销毁', async ({ page }) => {
  await page.goto('/test/fixtures/standalone.html');
  await page.evaluate(() => {
    window.selector = ui.createLanguageSelector(first, {
      setLanguage: (code) => calls.push(code),
    });
    window.languages = [
      { code: 'ja', label: '日本語' },
      { code: 'fr', label: 'Français' },
    ];
    selector.update({ languages, language: 'fr', label: 'Langue' });
    window.select = first.querySelector('[role="combobox"]');
  });
  const select = page.getByRole('combobox', { name: 'Langue' });
  await expect(page.locator('select')).toHaveCount(0);
  await expect(select).toHaveText('Français');
  expect(await select.evaluate((el) => parseFloat(getComputedStyle(el).paddingRight))).toBeGreaterThanOrEqual(16);
  await select.click();
  await expect(page.getByRole('option')).toHaveText(['日本語', 'Français']);
  await expect(page.getByRole('listbox')).toHaveCSS('backdrop-filter', /blur/);
  await select.press('Escape');
  await expect(select).toHaveAttribute('aria-expanded', 'false');
  await select.click();
  await page.locator('#origin').click();
  await expect(select).toHaveAttribute('aria-expanded', 'false');
  await select.click();
  await page.getByRole('option', { name: '日本語' }).click();
  await page.evaluate(() =>
    selector.update({ languages: languages.slice(0, 1), language: 'ja', disabled: true }),
  );
  await expect(page.getByRole('combobox')).toBeDisabled();
  await expect(page.locator('[role="option"]')).toHaveCount(1);
  await page.evaluate(() => {
    selector.destroy();
    select.click();
  });
  await expect(page.getByRole('combobox')).toHaveCount(0);
  expect(await page.evaluate(() => calls)).toEqual(['ja']);
});

test('标题和空档位随语言更新，允许作品覆盖文案', async ({ page }) => {
  await page.goto('/test/fixtures/standalone.html');
  await page.evaluate(() => {
    const title = ui.createTitle(first, {});
    const slots = ui.createSaveSlots(second, {});
    window.display = (language, labels) => {
      title.update({ language, labels, title: 'Demo', panels: ['load'] });
      slots.update({ language, labels, page: 1, pageSize: 1, summaries: [] });
    };
    display('zh-CN');
  });
  await expect(page.getByText('空档位')).toBeVisible();
  await page.evaluate(() => display('en'));
  await expect(page.getByText('Load')).toBeVisible();
  await expect(page.getByText('Empty')).toBeVisible();
  await page.evaluate(() => display('fr', { load: 'Charger', empty: 'Vide' }));
  await expect(page.getByText('Charger')).toBeVisible();
  await expect(page.getByText('Vide')).toBeVisible();
});
