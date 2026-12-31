import { test, expect } from '@playwright/test';

test('未知总量、解压、取消和重试由宿主控制，重复挂载不发起请求', async ({ page }) => {
  await page.goto('/test/fixtures/standalone.html');
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.evaluate(() => {
    const actions = { retry: () => calls.push('retry'), cancel: () => calls.push('cancel') };
    ui.createLoading(first, actions).destroy();
    const loading = ui.createLoading(first, actions);
    window.send = (phase, progress) =>
      loading.update({
        phase,
        message: phase,
        retryLabel: '重试',
        cancelLabel: '取消',
        canCancel: true,
        canRetry: true,
        ...progress,
      });
    send('cache');
  });
  const bar = page.getByRole('progressbar');
  await expect(bar).not.toHaveAttribute('value', /.+/);
  await page.evaluate(() => send('download', { completed: 120, total: 100 }));
  await expect(bar).toHaveAttribute('value', '100');
  await page.evaluate(() => send('unpack'));
  await expect(bar).toBeVisible();
  await expect(bar).not.toHaveAttribute('value', /.+/);
  await page.getByText('取消').click();
  await page.evaluate(() => send('error'));
  await expect(page.getByRole('alert')).toHaveText('error');
  await page.getByText('重试').click();
  await page.evaluate(() => send('ready'));
  await expect(page.locator('section')).toBeHidden();
  expect(await page.evaluate(() => calls)).toEqual(['cancel', 'retry']);
  expect(requests).toEqual([]);
});
