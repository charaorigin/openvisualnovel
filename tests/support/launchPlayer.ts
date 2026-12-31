import { expect, type Page } from '@playwright/test';

export const player = 'https://127.0.0.1:42819/index.html';
export const flash = '朝灯塔闪三下手电';
export const fold = '把信折回纸船的样子';

export function button(page: Page, name: string | RegExp) {
  return page.getByRole('button', { name, exact: typeof name === 'string' });
}
export async function reachChoice(page: Page) {
  await button(page, '开始游戏').click();
  await expect(button(page, /你再晚来一分钟/)).toBeVisible();
  await button(page, '快进').click();
  await expect(button(page, flash)).toBeVisible();
  await button(page, '快进').click();
}

export async function finish(page: Page, choice: typeof flash | typeof fold) {
  await button(page, choice).click();
  await expect(page.getByText(choice === flash ? /连按三下开关/ : /船底藏着半个蓝色邮戳/)).toBeVisible();
  await button(page, '快进').click();
  await button(page, '打开蓝戳抽屉').click();
  await button(page, '看窗框上的刻痕').click();
  await button(page, '长 · 短 · 短 · 长').click();
  await button(page, choice === flash ? '趁灯还亮着，连夜送信' : '留下来，请大家再热一碗面').click();
  await expect(page.getByRole('heading', { name: '故事结束' })).toBeVisible();
}
