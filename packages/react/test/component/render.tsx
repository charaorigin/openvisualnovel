import { act, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach } from 'vitest';
import { createScreenRegistry, GameProvider, GameScreens } from '@charaorigin/openvn-react';
import { defaultPreset } from '@charaorigin/openvn-react/screens';
import { mockSession } from '../fixtures/host/mock.js';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const cleanup = new Set<() => void>();

afterEach(() => {
  for (const unmount of cleanup) {
    unmount();
  }
});

export async function render(children: ReactNode) {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);

  function unmount() {
    act(() => root.unmount());
    container.remove();
    cleanup.delete(unmount);
  }

  cleanup.add(unmount);
  await act(async () => root.render(children));
  return { container, unmount };
}

export async function mount(engine = mockSession()) {
  const registry = createScreenRegistry();
  registry.install(defaultPreset);
  const view = await render(
    <GameProvider engine={engine} registry={registry}>
      <GameScreens />
    </GameProvider>,
  );

  return { ...view, engine, registry };
}

export async function click(root: Element, text: string) {
  const button = Array.from(root.querySelectorAll('button')).find(
    (item) => item.textContent === text,
  );
  if (!button) {
    throw new Error('Button missing: ' + text);
  }
  await act(async () => button.click());
}
