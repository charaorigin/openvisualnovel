import fs from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test, expect } from '../support/assetServer';
import { player, button, reachChoice, finish, flash } from '../support/launchPlayer';

for (const local of [true, false]) {
  test(
    local ? '中文空格路径中的独立 HTML 使用匿名跨域资源' : 'HTTPS 单页只访问清单和分包',
    async ({ page, assets }, info) => {
      const dir = info.outputPath('独立 游戏');
      await fs.mkdir(dir, { recursive: true });
      const path = join(dir, '试玩 版.html');
      await fs.copyFile(join(process.env.OPENVN_SITE!, 'single-html/player/index.html'), path);
      const url = local ? pathToFileURL(path).href : player;
      const requests: string[] = [];
      page.on('request', (request) => requests.push(request.url()));
      if (local) {
        assets.setMode('no-cors');
      }
      await page.goto(url);
      if (local) {
        await expect(page.getByRole('alert')).toContainText('读取清单');
        assets.setMode('normal');
        await button(page, '重试').click();
      }
      await reachChoice(page);
      await finish(page, flash);
      expect(await fs.readdir(dir)).toEqual(['试玩 版.html']);
      const unexpected = requests.filter(
        (address) =>
          address !== url &&
          !address.startsWith('blob:') &&
          !address.startsWith('https://127.0.0.1:42819/content/'),
      );
      expect(unexpected).toEqual([]);
      expect(assets.requests.filter((path) => path.endsWith('manifest.json'))).toHaveLength(
        local ? 2 : 1,
      );
    },
  );
}
