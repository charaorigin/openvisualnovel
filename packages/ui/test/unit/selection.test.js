import assert from 'node:assert/strict';
import test from 'node:test';
import { createSaveController } from '@charaorigin/openvn-ui';

test('晚到的翻页响应与销毁后的错误都不能覆盖当前结果', async () => {
  const pending = new Map();
  const states = [];
  const controller = createSaveController({
    mode: 'load',
    list: (page) => new Promise((resolve, reject) => pending.set(page, { resolve, reject })),
    render: (state) => states.push(state),
  });
  const first = controller.selectPage(1);
  const second = controller.selectPage(2);
  pending.get(2).resolve([{ slot: 10 }]);
  await second;
  pending.get(1).resolve([{ slot: 2 }]);
  await first;
  assert.deepEqual(states.at(-1).summaries, [{ slot: 10 }]);
  assert.equal(states.at(-1).page, 2);
  const third = controller.selectPage(3);
  const count = states.length;
  controller.destroy();
  pending.get(3).reject(Error('old'));
  await third;
  assert.equal(states.length, count);
});

test('写入失败时保留旧档，忽略重复点击和页外槽位', async () => {
  const selected = [];
  let model;
  const controller = createSaveController({
    mode: 'save',
    list: async () => [{ slot: 0, text: '原存档' }],
    select: async (slot) => {
      selected.push(slot);
      throw Error('空间不足');
    },
    render: (state) => {
      model = state;
    },
  });
  await controller.selectPage(1);
  await controller.selectSlot(10);
  await Promise.all([controller.selectSlot(0), controller.selectSlot(0)]);
  assert.deepEqual(selected, [0]);
  assert.match(model.error, /空间不足/);
  assert.equal(model.summaries[0].text, '原存档');
  assert.equal(model.busy, false);
});
