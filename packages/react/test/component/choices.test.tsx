import { act } from 'react';
import { expect, it, vi } from 'vitest';
import { createScreenRegistry, GameProvider, ScreenSlot } from '@charaorigin/openvn-react';
import { minimalPreset } from '@charaorigin/openvn-react/screens';
import { mapChoiceProps } from '@charaorigin/openvn-react/legacy';
import { mockSession } from '../fixtures/host/mock.js';
import { render, click } from './render.js';

it('submits only visible enabled options with the current request ID', async () => {
  const engine = mockSession();
  await engine.boot();
  await engine.start();
  const model = {
    requestId: 'before',
    label: '选择',
    options: [
      { id: '2', text: '禁用', disabled: true },
      { id: '3', text: '可用', disabled: false },
    ],
  };
  engine.publish({ ...engine.getSnapshot(), choice: model });
  const choose = vi.spyOn(engine, 'choose');
  const old = mapChoiceProps({ model, actions: { choose: engine.choose } });
  const advance = vi.fn();
  const registry = createScreenRegistry();
  registry.install(minimalPreset);
  const { container } = await render(
    <div onClick={advance}>
      <GameProvider engine={engine} registry={registry}>
        <ScreenSlot screen="choose" />
      </GameProvider>
    </div>,
  );
  expect(container.querySelectorAll('button')).toHaveLength(2);
  await click(container, '禁用');
  expect(choose).not.toHaveBeenCalled();
  await engine.save(0);
  await act(async () => engine.load(0));
  expect(old.onSelect('3')).toBe(false);
  expect(choose).toHaveBeenCalledWith('before', '3');
  const request = engine.getSnapshot().choice!.requestId;
  await click(container, '用手电回应');
  expect(choose).toHaveBeenLastCalledWith(request, '1');
  expect(container.querySelector('button')).toBeNull();
  expect(advance).not.toHaveBeenCalled();
});

it('falls back once and exposes a retry for a broken default', async () => {
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  function expectedError(event: ErrorEvent) {
    if (event.error?.message === 'failure') {
      event.preventDefault();
    }
  }
  window.addEventListener('error', expectedError);
  try {
    const engine = mockSession('mock');
    await engine.boot();
    const registry = createScreenRegistry();
    registry.install(minimalPreset);
    function Broken(): never {
      throw new Error('failure');
    }
    registry.register('choose', 'broken', Broken);
    registry.select('choose', 'broken');
    const { container } = await render(
      <GameProvider engine={engine} registry={registry}>
        <ScreenSlot screen="choose" />
      </GameProvider>,
    );
    expect(container.textContent).toContain('模拟选择');
    act(() => {
      registry.select('choose', 'default');
      registry.register('choose', 'default', Broken, { replace: true });
    });
    expect(container.textContent).toContain('choose');
    await click(container, '重试');
    expect(container.querySelectorAll('[role=alert]')).toHaveLength(1);
  } finally {
    window.removeEventListener('error', expectedError);
    errors.mockRestore();
  }
});
