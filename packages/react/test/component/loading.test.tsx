import { act } from 'react';
import { expect, it } from 'vitest';
import { click, mount } from './render.js';

it('waits through unpacking even after download reached 100%', async () => {
  const { container, engine } = await mount();
  const { publish } = engine.bootState;
  act(() => publish({ phase: 'download', completed: 8, unit: 'bytes', total: 8 }));
  expect(container.textContent).toContain('8 / 8 bytes');
  act(() => publish({ phase: 'unpack', completed: 1, unit: 'files' }));
  expect(container.querySelector('progress')?.hasAttribute('value')).toBe(false);
  expect(container.textContent).not.toContain('开始游戏');
  await click(container, '取消');
  expect(container.textContent).toContain('已取消');
  await click(container, '重试');
  expect(container.textContent).toContain('开始游戏');
});

it('reports the failed stage without offering an unsupported retry', async () => {
  const { container, engine } = await mount();
  act(() =>
    engine.bootState.publish({
      phase: 'error',
      completed: 0,
      error: { at: 'verify', message: 'bad pack', retryable: false },
    }),
  );
  expect(container.textContent).toContain('校验资源 · bad pack');
  expect(container.querySelector('button')).toBeNull();
});
