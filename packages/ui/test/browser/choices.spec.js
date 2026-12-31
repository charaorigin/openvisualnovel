import { test, expect } from '@playwright/test';

test.use({ hasTouch: true });

test('同一请求复用节点、移动焦点，新请求丢弃旧回调，键盘和触屏各提交一次', async ({ page }) => {
  await page.goto('/test/fixtures/standalone.html');
  await page.locator('#origin').focus();
  await page.evaluate(async () => {
    window.slot = ui.mountSlot(first, ui.createRegistry(ui.defaultPreset), 'choose', {
      choose: (...args) => calls.push(args),
    });
    window.choose = (requestId, values) =>
      slot.update({
        requestId,
        label: '选一项',
        options: values.map(([id, text, disabled]) => ({ id, text, disabled })),
      });
    await choose('first', [
      ['a', '甲'],
      ['b', '乙'],
      ['c', '丙'],
    ]);
    window.original = first.querySelector('button');
    await choose('first', [
      ['b', '乙'],
      ['a', '甲2'],
      ['c', '丙'],
    ]);
  });
  await expect(page.getByText('甲2')).toBeFocused();
  await expect(page.getByRole('group')).toHaveCSS('backdrop-filter', /blur/);
  await expect(page.getByRole('group')).toHaveAttribute('data-label', '选一项');
  expect(await page.evaluate(() => document.activeElement === original)).toBe(true);
  await page.evaluate(() =>
    choose('first', [
      ['b', '乙'],
      ['a', '甲2', true],
      ['c', '丙'],
    ]),
  );
  await expect(page.getByText('丙')).toBeFocused();
  await page.evaluate(() => choose('first', [['b', '乙']]));
  await expect(page.getByText('乙')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.evaluate(async () => {
    const oldClick = first.querySelector('button').onclick;
    await choose('second', [['b', '乙']]);
    oldClick();
  });
  await page.getByText('乙').tap();
  await page.evaluate(() => slot.update(null));
  await expect(page.locator('#origin')).toBeFocused();
  expect(await page.evaluate(() => calls)).toEqual([
    ['first', 'b'],
    ['second', 'b'],
  ]);
});
