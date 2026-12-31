import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/test/fixtures/standalone.html');
});

test('替换工厂后旧操作失效，相同模型不重复更新，卸载保留宿主节点', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const registry = ui.createRegistry(ui.defaultPreset);
    let previous;
    registry.register('title', 'custom', (host, actions) => {
      previous = actions.start;
      return {
        update() {
          calls.push('update');
        },
        destroy() {
          calls.push('destroy');
        },
      };
    });
    first.append('保留');
    const slot = ui.mountSlot(first, registry, 'title', { start: () => calls.push('start') });
    const model = { title: 'OpenVN', panels: [] };
    await slot.update(model, 'custom');
    await slot.update(model, 'custom');
    await slot.update(model, 'default');
    previous();
    first.querySelector('button').click();
    slot.destroy();
    slot.destroy();
    await slot.update(model);
    return { calls, text: first.textContent };
  });
  expect(result).toEqual({ calls: ['update', 'destroy', 'start'], text: '保留' });
});

test('预览切换和卸载各清理一次，点击不穿透到背景', async ({ page }) => {
  await page.evaluate(async () => {
    first.onclick = () => calls.push('background');
    window.slot = ui.mountSlot(first, ui.createRegistry(ui.defaultPreset), 'extra', {
      preview: (item) => {
        calls.push(item.name);
      },
      stop: () => calls.push('stop'),
    });
    await slot.update([{ name: '海' }, { name: '山' }]);
  });
  await page.getByText('海').click();
  await page.getByText('山').click();
  await page.evaluate(() => slot.destroy());
  expect(await page.evaluate(() => calls)).toEqual(['海', 'stop', '山', 'stop']);
});

test('存读档翻页后旧按钮失效，更新忙状态保留缩略图', async ({ page }) => {
  const result = await page.evaluate(() => {
    const slots = ui.createSaveSlots(first, {
      selectSlot: (slot) => calls.push(slot),
      selectPage: (page) => calls.push('page ' + page),
    });
    const model = {
      mode: 'load',
      page: 1,
      pageSize: 2,
      summaries: [
        {
          slot: 0,
          text: '甲',
          previewImage: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==',
        },
      ],
    };
    slots.update(model);
    const old = first.querySelector('button');
    const image = old.querySelector('img');
    slots.update({ ...model, busy: true });
    old.click();
    const retained = image === old.querySelector('img');
    first.querySelector('nav button:last-child').click();
    slots.update({ ...model, page: 2, summaries: [{ slot: 3, text: '乙' }] });
    old.click();
    for (const button of first.querySelectorAll('.ovn-slots button')) button.click();
    return { calls, retained };
  });
  expect(result).toEqual({ calls: ['page 2', 3], retained: true });
});
