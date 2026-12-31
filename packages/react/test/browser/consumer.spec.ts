import { test, expect } from '@playwright/test';
import type { GameSession } from '@charaorigin/openvn-react';
import type { ScreenRegistry } from '@charaorigin/openvn-react';

interface Host {
  registry: ScreenRegistry;
  engine: GameSession;
  dispose(): Promise<void>;
}

declare global {
  interface Window {
    hosts: { full: Host; minimal: Host };
    loadExample(kind: string): Promise<boolean>;
  }
}

test('public imports mount two isolated hosts with no canvas or automatic SDK installation', async ({
  page,
}) => {
  const errors: string[] = [];
  const pixiRequests: string[] = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (path.includes('/pixi/') || path.includes('/pixi.js')) {
      pixiRequests.push(path);
    }
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/test/fixtures/host/');
  const full = page.locator('#full');
  const minimal = page.locator('#minimal');
  await expect(full.getByText('开始游戏')).toBeFocused();
  await expect(full.getByText('开始游戏')).toHaveCSS('backdrop-filter', /blur/);
  await expect(full.locator('.ovn')).toHaveAttribute('lang', 'zh-CN');
  await expect(minimal.locator('.ovn')).toHaveAttribute('lang', 'en');
  await expect(full.locator('.ovn')).toHaveCSS('background-color', 'rgb(255, 253, 247)');
  await expect(page.locator('canvas')).toHaveCount(0);
  expect(pixiRequests).toEqual([]);
  expect(await page.evaluate(() => '__OPENVN_UI_SDK__' in window)).toBe(false);
  await minimal.locator('.ovn-textbox').click();
  await expect(minimal.locator('[data-variant="cards"]')).toBeVisible();
  await minimal.getByText('去山坡上找她').click();
  await expect(minimal.locator('.ovn-textbox')).toContainText('跑到坡顶');
  await page.evaluate(() => window.hosts.minimal.dispose());
  await full.getByText('开始游戏').click();
  await full.locator('.ovn-textbox').click();
  await expect(full.getByRole('group')).toHaveCSS('backdrop-filter', /blur/);
  await expect(full.locator('[data-screen="choose"]')).toHaveAttribute(
    'data-variant',
    'default',
  );
  await page.keyboard.press('Enter');
  await expect(full.locator('.ovn-textbox')).toContainText('到家了');
  expect(errors).toEqual([]);
});

test('save at choice and restore into the second ending', async ({ page }) => {
  await page.goto('/test/fixtures/host/');
  const host = page.locator('#full');
  await host.getByText('开始游戏').click();
  await host.locator('.ovn-textbox').click();
  const menu = host.getByRole('dialog');
  await host.getByRole('button', { name: '操作菜单' }).click();
  await host.getByText('保存').click();
  await expect(menu.locator('.ovn-menu')).toHaveCSS('backdrop-filter', /blur/);
  await menu.locator('.ovn-slot-list button').first().click();
  await expect(menu.locator('time')).toHaveCount(1);
  await menu.getByText('关闭').click();
  await expect(host.getByRole('button', { name: '操作菜单' })).toBeFocused();
  await host.getByText('用手电回应').click();
  await expect(host.locator('.ovn-textbox')).toContainText('到家了');
  await host.locator('.ovn-textbox').click();
  await expect(host.locator('.ovn-textbox')).toHaveCount(0);
  await host.getByRole('button', { name: '操作菜单' }).click();
  await host.getByText('读取').click();
  await menu.locator('.ovn-slot-list button').first().click();
  await expect(menu).toHaveCount(0);
  await host.getByText('去山坡上找她').click();
  await expect(host.locator('.ovn-textbox')).toContainText('跑到坡顶');
  await host.locator('.ovn-textbox').click();
  expect(await page.evaluate(() => window.hosts.full.engine.getSnapshot().phase)).toBe(
    'ended',
  );
});

test('mock preview can select independently', async ({ page }) => {
  await page.goto('/test/fixtures/host/?mode=mock');
  await page.locator('#full').getByText('预览', { exact: true }).click();
  await expect(page.locator('#full')).toContainText('模拟分支');
  await expect(page.locator('#minimal')).toContainText('模拟选择');
});

test('对白栏按舞台比例居中，手机横竖屏全宽，长句换行只增加高度', async ({ page }) => {
  await page.goto('/test/fixtures/host/?mode=input');
  const host = page.locator('#full');
  const box = host.locator('.ovn-textbox');
  await host.getByText('开始游戏').click();
  const input = host.getByRole('textbox');
  await input.fill('OpenVN'.repeat(30));
  await input.press('Enter');
  await expect(box).toContainText('你好');
  for (const [width, height, ratio] of [[1280, 720, 0.8], [390, 844, 1], [844, 390, 1]]) {
    await page.setViewportSize({ width, height });
    const stage = (await host.locator('.ovn-scene').boundingBox())!;
    const long = (await box.boundingBox())!;
    expect(long.width).toBeCloseTo(stage.width * ratio, 0);
    expect(long.x).toBeCloseTo(stage.x + (stage.width - long.width) / 2, 0);
    expect(await box.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    const short = (await page.locator('#minimal .ovn-textbox').boundingBox())!;
    expect(long.width).toBeCloseTo(short.width, 0);
    expect(long.height).toBeGreaterThan(short.height);
  }
});
