import { test, expect } from '../support/assetServer';
import { reachChoice, finish, flash, fold, button } from '../support/launchPlayer';

test('在选择前快存，回看后快读改选，两个分支均结束', async ({ page, web }) => {
  await page.goto(web);
  await reachChoice(page);
  await page.getByRole('button', { name: '操作菜单' }).click();
  await button(page, '快存').click();
  await page.getByRole('button', { name: '操作菜单' }).click();
  await button(page, '回看').click();
  await expect(button(page, /先回个信/)).toBeVisible();
  await button(page, '关闭').click();
  await finish(page, flash);
  await page.getByRole('button', { name: '操作菜单' }).click();
  await button(page, '快读').click();
  await finish(page, fold);
  await expect(page.locator('.ovn-stage > canvas.ovn-pixi-canvas')).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(1);
});

test('普通档可跨刷新继续，可在读取菜单恢复选择和流程图节点', async ({ page, web }) => {
  await page.goto(web);
  await reachChoice(page);
  await page.getByRole('button', { name: '操作菜单' }).click();
  await button(page, '保存').click();
  await button(page, /^01/).click();
  await expect(button(page, /^01.*先回个信/)).toBeVisible();
  await page.reload();
  await button(page, '继续游戏').click();
  await button(page, fold).click();
  await expect(page.getByText(/船底藏着半个蓝色邮戳/)).toBeVisible();
  await page.getByRole('button', { name: '操作菜单' }).click();
  await button(page, '读取').click();
  await button(page, /^01.*先回个信/).click();
  await page.getByRole('button', { name: '操作菜单' }).click();
  await button(page, '流程图').click();
  await expect(button(page, '渡船码头')).toBeEnabled();
  await button(page, '关闭').click();
  await finish(page, flash);
});
