import { expect, test } from '@playwright/test';
import { openChoice, requestId, startGame } from './game';

test('底部箭头可以前后切换对白，不能跳过选项', async ({ page }) => {
  const host = await startGame(page);
  const previous = host.getByRole('button', { name: '上一句' });
  const next = host.getByRole('button', { name: '下一句' });
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(next).toBeDisabled();
  await host.getByText('去山坡上找她').click();
  await expect(host.locator('.ovn-textbox')).toContainText('跑到坡顶');
  await previous.click();
  await expect(host.locator('.ovn-textbox')).toContainText('山那边亮起一盏灯');
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(host.getByText('用手电回应')).toBeEnabled();
});

test('real session filters choices and rejects requests captured before restore', async ({
  page,
}) => {
  const host = await startGame(page, 'conditions');
  await expect(host.getByText('隐藏')).toHaveCount(0);
  await expect(host.getByText('禁用')).toBeDisabled();
  await expect(host.getByText('可用')).toBeEnabled();

  const result = await page.evaluate(async () => {
    const { engine } = window.full;
    const { sceneId, choice } = engine.getSnapshot();
    const option = choice?.options.find((item) => item.text === '可用');
    if (!choice || !option) {
      throw new Error('Expected an active choice with an enabled option.');
    }

    await engine.save(0);
    await engine.load(0);
    const staleAccepted = engine.choose(choice.requestId, option.id);
    return { sceneId, staleAccepted };
  });

  expect(result.sceneId).toBe('start.txt');
  expect(result.staleAccepted).toBe(false);
  await host.getByText('可用').click();
  await expect(host.locator('.ovn-textbox')).toContainText('成功');
});

test('saving a choice and loading it after the ending unlocks a different branch', async ({
  page,
}) => {
  const host = await openChoice(page);
  const original = await requestId(page);
  const menu = host.getByRole('dialog');
  await host.getByRole('button', { name: '操作菜单' }).click();
  await host.getByText('保存').click();
  await menu.locator('.ovn-slot-list button').first().click();
  await expect(menu.locator('time')).toHaveCount(1);
  await menu.getByText('关闭').click();
  await host.getByText('用手电回应').click();
  const textbox = host.locator('.ovn-textbox');
  await expect(textbox).toContainText('到家了');
  await textbox.click();
  expect(await page.evaluate(() => window.full.engine.getSnapshot().phase)).toBe('ended');

  await host.getByRole('button', { name: '操作菜单' }).click();
  await host.getByText('读取').click();
  await menu.locator('.ovn-slot-list button').first().click();
  await expect(menu).toHaveCount(0);
  await expect(host.getByText('去山坡上找她')).toBeEnabled();
  expect(await requestId(page)).not.toBe(original);
  await host.getByText('去山坡上找她').click();
  await expect(textbox).toContainText('跑到坡顶');
  await textbox.click();
  expect(await page.evaluate(() => window.full.engine.getSnapshot().phase)).toBe('ended');
});

test('quick load restores the choice without occupying a numbered save slot', async ({
  page,
}) => {
  const host = await openChoice(page);
  const original = await requestId(page);
  await host.getByRole('button', { name: '操作菜单' }).click();
  await host.getByText('快存').click();
  await page.evaluate(() => window.full.engine.idle());
  expect(await page.evaluate(() => window.full.engine.listSaves())).toEqual([]);
  await host.getByText('用手电回应').click();
  await host.getByRole('button', { name: '操作菜单' }).click();
  await host.getByText('快读').click();
  await expect(host.getByText('用手电回应')).toBeVisible();
  expect(await requestId(page)).not.toBe(original);
});

test('rewinding from history restores the earlier line and trims later entries', async ({
  page,
}) => {
  const host = await openChoice(page);
  await host.getByText('去山坡上找她').click();
  await host.getByRole('button', { name: '操作菜单' }).click();
  await host.getByText('回看').click();
  const history = host.getByRole('dialog');
  const list = history.locator('[data-openvn-backlog-scroll]');
  await expect(list).toHaveCSS('display', 'grid');
  await expect(list.locator('button').first()).toHaveCSS('text-align', 'start');
  await expect(history.locator('.ovn-menu')).toHaveCSS('overflow-y', 'auto');
  await history.getByText('山那边亮起一盏灯', { exact: false }).click();
  await expect(history).toHaveCount(0);
  expect(await page.evaluate(() => window.full.engine.getBacklog().length)).toBe(1);
  await host.locator('.ovn-textbox').click();
  await expect(host.getByText('用手电回应')).toBeEnabled();
});
