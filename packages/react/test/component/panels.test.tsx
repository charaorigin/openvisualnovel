import { act } from 'react';
import { expect, it, vi } from 'vitest';
import {
  GameProvider,
  GameScreens,
  createScreenRegistry,
  type SaveSummary,
  type GameSession,
} from '@charaorigin/openvn-react';
import { defaultPreset } from '@charaorigin/openvn-react/screens';
import { mockSession } from '../fixtures/host/mock.js';
import { click, mount, render } from './render.js';

async function playing() {
  const engine = mockSession();
  await engine.boot();
  await engine.start();
  await engine.save(0);
  return engine;
}

function selectFirst(container: Element) {
  const slot = container.querySelector<HTMLButtonElement>('.ovn-slot-list button')!;
  return act(async () => slot.click());
}

it('a failed save retains the existing summary', async () => {
  const engine = await playing();
  vi.spyOn(engine, 'save').mockRejectedValue(new Error('full disk'));
  const { container } = await mount(engine);
  await click(container, '保存');
  await selectFirst(container);
  expect(container.querySelector('[role=alert]')?.textContent).toContain('full disk');
  expect(container.querySelector('.ovn-slot-list')?.textContent).toContain('山那边亮起一盏灯');
});

it('a failed load leaves the menu and story intact', async () => {
  const engine = await playing();
  vi.spyOn(engine, 'load').mockRejectedValue(new Error('missing'));
  const before = engine.getSnapshot();
  const { container } = await mount(engine);
  await click(container, '读取');
  await selectFirst(container);
  expect(container.querySelector('[role=dialog]')?.textContent).toContain('missing');
  expect(engine.getSnapshot()).toBe(before);
});

it('ignores earlier page requests that resolve after switching pages', async () => {
  const engine = await playing();
  let finish!: (items: SaveSummary[]) => void;
  const slow = new Promise<SaveSummary[]>((resolve) => {
    finish = resolve;
  });
  const summary = (await engine.listSaves())[0];
  vi.spyOn(engine, 'listSaves')
    .mockReturnValueOnce(slow)
    .mockResolvedValueOnce([{ ...summary, slot: 10, text: '第二页' }]);
  const { container } = await mount(engine);
  await click(container, '读取');
  await click(container, '下一页');
  await act(async () => finish([summary]));
  expect(container.querySelector('.ovn-slot-list')?.textContent).toContain('第二页');
});

it('prevents locked jumps and releases the active preview on leaving the gallery', async () => {
  const engine: GameSession = await playing();
  const jump = vi.spyOn(engine, 'loadNode');
  const release = vi.fn();
  engine.getPlayerData = () => ({
    optionData: {},
    appreciationData: {
      cg: [],
      bgm: [{ name: '潮声', url: 'waves.ogg', series: 'sea' }],
    },
  });
  const registry = createScreenRegistry();
  registry.install(defaultPreset);
  const { container } = await render(
    <GameProvider
      engine={engine}
      registry={registry}
      options={{
        nodes: [{ chart: 'story', node: 'shore', label: '岸边' }],
        preview: () => release,
      }}
    >
      <GameScreens />
    </GameProvider>,
  );
  await click(container, '流程图');
  const dialog = container.querySelector('[role=dialog]')!;
  await click(dialog, '未解锁');
  expect(jump).not.toHaveBeenCalled();
  await click(dialog, '鉴赏');
  await click(dialog, '潮声');
  await click(dialog, '关闭');
  expect(release).toHaveBeenCalledTimes(1);
});
