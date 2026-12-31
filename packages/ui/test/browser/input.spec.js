import { test, expect } from '@playwright/test';

test('中文组合输入期间不提交，失败保留文字和焦点，切换请求拒绝旧表单', async ({ page }) => {
  await page.goto('/test/fixtures/standalone.html');
  await page.locator('#origin').focus();
  await page.evaluate(() => {
    window.input = ui.createInputDialog(first, {
      submitInput(id, value) {
        calls.push([id, value]);
        return value === '小林';
      },
    });
    window.ask = (requestId) =>
      input.update({ requestId, title: '姓名', buttonText: '确定', ruleText: '请重试' });
    ask('one');
    window.old = first.querySelector('form');
  });
  const field = page.getByRole('textbox');
  await expect(field).toBeFocused();
  await field.fill('林');
  await field.dispatchEvent('compositionstart');
  await page.evaluate(() => ask('one'));
  await page.keyboard.press('Enter');
  await field.dispatchEvent('compositionend');
  expect(await page.evaluate(() => calls)).toEqual([]);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alert')).toHaveText('请重试');
  await expect(field).toHaveValue('林');
  await expect(field).toBeFocused();
  await page.evaluate(() => {
    ask('two');
    old.dispatchEvent(new Event('submit', { cancelable: true }));
  });
  await field.fill('小林');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => calls)).toEqual([
    ['one', '林'],
    ['two', '小林'],
  ]);
  await page.evaluate(() => input.destroy());
  await expect(page.locator('#origin')).toBeFocused();
});

test('全局模态弹窗阻止背景聚焦，Escape 关闭后还原焦点', async ({ page }) => {
  await page.goto('/test/fixtures/standalone.html');
  await page.locator('#origin').focus();
  await page.evaluate(async () => {
    const slot = ui.mountSlot(first, ui.createRegistry(ui.defaultPreset), 'globalDialog', {
      cancel: () => slot.update(null),
    });
    await slot.update({ title: '确认退出？' });
  });
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.locator('#origin').evaluate((node) => node.focus());
  await expect(page.locator('#origin')).not.toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#origin')).toBeFocused();
});
