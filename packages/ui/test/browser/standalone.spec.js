import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/test/fixtures/standalone.html');
});

test('独立 ESM、两套主题，五次挂载后只转发一次点击', async ({ page }) => {
  const resources = await page.evaluate(() => {
    const model = { title: 'Demo', canContinue: false, panels: [] };
    const actions = { start: () => calls.push('start') };
    for (let i = 0; i < 5; i++) {
      const title = ui.createTitle(first, actions);
      title.update(model);
      const stale = first.querySelector('button');
      title.destroy();
      title.destroy();
      stale.click();
    }
    ui.createTitle(first, actions).update(model);
    ui.createTitle(second, actions).update(model);
    return performance.getEntriesByType('resource').map((item) => new URL(item.name).pathname);
  });
  expect(resources.some((path) => path.endsWith('/index.js'))).toBe(true);
  expect(resources.some((path) => /react|pixi|engine|@vite/.test(path))).toBe(false);
  await expect(page.locator('#first h1')).toHaveCSS('color', 'rgb(18, 52, 86)');
  await expect(page.locator('#second h1')).toHaveCSS('color', 'rgb(101, 67, 33)');
  await page.locator('#first button').first().click();
  expect(await page.evaluate(() => calls)).toEqual(['start']);
});

test('变体初始化失败保留旧界面，慢变体不能覆盖新变体', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const registry = ui.createRegistry(ui.defaultPreset);
    const slot = ui.mountSlot(first, registry, 'choose', { choose: (...args) => calls.push(args) });
    const model = { requestId: 'r', options: [{ id: 'one', text: '选我' }] };
    let release;
    let stale;
    registry.register('choose', 'slow', async (root, actions) => {
      stale = actions.choose;
      await new Promise((resolve) => {
        release = resolve;
      });
      return {
        update() {},
        destroy() {
          calls.push('disposed');
        },
      };
    });
    registry.register('choose', 'broken', () => {
      throw Error('broken');
    });
    await slot.update(model);
    await slot.update(model, 'broken').catch((error) => calls.push(error.message));
    first.querySelector('button').click();
    const slow = slot.update(model, 'slow');
    await slot.update(model);
    release();
    await slow;
    stale('r', 'one');
    return calls;
  });
  expect(result).toEqual(['broken', ['r', 'one'], 'disposed']);
  await expect(page.getByText('选我')).toBeVisible();
});

test('对白只逐字显示末段，安全显示普通文本和受限注音，补全不推进', async ({ page }) => {
  await page.evaluate(() => {
    window.box = ui.createTextbox(first, { advance: () => calls.push('advance') });
    window.line = {
      segments: ['<em>开头</em><br><ruby>字<rt>zi</rt></ruby>', '<img src=x>结尾'],
      speaker: '旁白',
      performing: true,
      textDelay: 60000,
    };
    box.update(line);
  });
  await expect(page.locator('em')).toHaveText('开头');
  await expect(page.locator('rt')).toHaveText('zi');
  await expect(page.locator('main button')).not.toContainText('结尾');
  await page.evaluate(() => box.update({ ...line, performing: false }));
  await expect(page.locator('img')).toHaveCount(0);
  await expect(page.locator('main button')).toContainText('<img src=x>结尾');
  expect(await page.evaluate(() => calls)).toEqual([]);
  await page.locator('main button').click();
  expect(await page.evaluate(() => calls)).toEqual(['advance']);
});

test('手机宽度下默认对白和控制栏使用毛玻璃，按下快进保持可辨识', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    Object.assign(first.style, { position: 'relative', paddingTop: '400px' });
    ui.createTextbox(first, {}).update({ segments: ['晚安。'] });
    ui.createBottomControlPanel(first, {
      previous: () => calls.push('previous'),
      advance: () => calls.push('next'),
      quickSave: () => calls.push('save'),
    }).update({
      canPrevious: true,
      panels: ['save', 'load', 'options', 'backlog', 'flowchart', 'extra'],
      fast: true,
    });
  });
  const box = page.locator('.ovn-textbox');
  await box.hover();
  await expect(box).toHaveCSS('text-align', 'center');
  await expect(box).toHaveCSS('backdrop-filter', /blur/);
  await expect(box).toHaveCSS('color', 'rgb(255, 255, 255)');
  const nav = page.locator('.ovn-controls');
  await expect(nav.locator('.ovn-actions')).toHaveCSS('backdrop-filter', /blur/);
  expect(await nav.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await nav.getByRole('button', { name: '操作菜单' }).click();
  await expect(nav.getByText('自动')).toHaveCSS('box-shadow', 'none');
  await expect(nav.getByText('快进')).not.toHaveCSS('box-shadow', 'none');
  await nav.getByText('快存').click();
  await expect(nav.getByText('快存')).toBeHidden();
  await nav.getByRole('button', { name: '上一句' }).click();
  await nav.getByRole('button', { name: '下一句' }).click();
  expect(await page.evaluate(() => calls)).toEqual(['save', 'previous', 'next']);
  await page.setViewportSize({ width: 844, height: 390 });
  const tools = nav.locator('.ovn-tools');
  await expect(tools).toHaveCSS('padding-bottom', '10px');
  await expect(tools).toHaveCSS('padding-right', '6px');
  await expect(nav.getByText('快进')).toHaveCSS('cursor', 'pointer');
});

test('预设菜单、设置、档位和收藏通过回调报告操作', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const registry = ui.createRegistry(ui.defaultPreset);
    const panels = ['save', 'load', 'options', 'backlog', 'extra', 'flowchart'];
    async function click(screen, model, action, selector = 'button') {
      const slot = ui.mountSlot(first, registry, screen, {
        [action]: (...args) => calls.push([action, ...args]),
      });
      await slot.update(model);
      first.querySelector(selector).click();
      slot.destroy();
    }
    await click('menuPanel', { active: 'save', panels }, 'open', 'button:last-child');
    await click('bottomControlPanel', { panels, auto: false }, 'setAuto', '.ovn-auto');
    const model = { page: 2, pageSize: 10, summaries: [{ slot: 10, text: '旧档' }] };
    for (const mode of ['save', 'load']) await click(mode, { ...model, mode }, 'selectSlot');
    await click('backlog', [{ text: '前情' }], 'rewind');
    await click('flowchart', [{ unlocked: true, chart: 'c', node: 'n', label: '章节' }], 'jump');
    await click('extra', [{ name: '图' }], 'preview');
    const settings = [{ key: 'vol', label: '声音', min: 0, max: 10, initial: 3 }];
    const options = ui.createOptions(first, { change: (...args) => calls.push(args) });
    options.update({ settings, values: {} });
    const input = first.querySelector('input');
    input.value = '8';
    input.dispatchEvent(new Event('change'));
    options.destroy();
    return calls;
  });
  expect(result).toEqual([
    ['open', 'flowchart'],
    ['setAuto', true],
    ['selectSlot', 10],
    ['selectSlot', 10],
    ['rewind', 0],
    ['jump', 'c', 'n'],
    ['preview', { name: '图' }],
    ['vol', 8],
  ]);
});

test('对白栏宽度与字数无关，手机横竖屏全宽，长句自动增高', async ({ page }) => {
  await page.evaluate(() => {
    const box = ui.createTextbox(first, {});
    window.say = text => box.update({ speaker: '林汐', segments: [text] });
  });
  const box = page.locator('.ovn-textbox');
  for (const [width, height, ratio] of [[1280, 720, 0.8], [390, 844, 1], [844, 390, 1]]) {
    await page.setViewportSize({ width, height });
    const stage = await page.locator('#first').boundingBox();
    await page.evaluate(() => say('晚安。'));
    const short = await box.boundingBox();
    expect(short.width).toBeCloseTo(stage.width * ratio, 0);
    expect(short.x).toBeCloseTo(stage.x + (stage.width - short.width) / 2, 0);
    await page.evaluate(() => say('灯塔来信'.repeat(24) + 'OpenVN'.repeat(20)));
    const long = await box.boundingBox();
    expect(long.width).toBe(short.width);
    expect(long.height).toBeGreaterThan(short.height);
    expect(await box.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
});
