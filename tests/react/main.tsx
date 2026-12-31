import { StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import {
  GameProvider,
  GameScreens,
  ScreenSlot,
  createScreenRegistry,
  useGameUI,
} from '@charaorigin/openvn-react';
import { CardChoices, defaultPreset, minimalPreset } from '@charaorigin/openvn-react/screens';
import '@charaorigin/openvn-react/styles.css';
import { createSession } from './session';

const mode = new URLSearchParams(location.search).get('mode');

function DialogTrigger() {
  const { showDialog } = useGameUI();
  return (
    <button type="button" onClick={() => showDialog({ title: '离开游戏？', onConfirm() {} })}>
      弹窗
    </button>
  );
}

async function mount(id: 'full' | 'minimal') {
  const engine = createSession(mode);
  const registry = createScreenRegistry();
  const root = createRoot(document.getElementById(id)!);
  if (id === 'full') {
    registry.install(defaultPreset);
  } else {
    registry.install(minimalPreset);
    registry.register('choose', 'cards', CardChoices);
    registry.select('choose', 'cards');
  }

  flushSync(() => {
    root.render(
      <StrictMode>
        <GameProvider engine={engine} registry={registry}>
          {id === 'full' ? (
            <>
              {mode === 'dialog' && <DialogTrigger />}
              <GameScreens />
            </>
          ) : (
            <>
              <ScreenSlot screen="textbox" />
              <ScreenSlot screen="choose" />
            </>
          )}
        </GameProvider>
      </StrictMode>,
    );
  });

  await engine.boot();
  if (id === 'minimal') {
    await engine.start();
  }
  async function dispose() {
    root.unmount();
    await engine.dispose();
  }

  return { engine, registry, dispose };
}

declare global {
  interface Window {
    full: Awaited<ReturnType<typeof mount>>;
    minimal?: Awaited<ReturnType<typeof mount>>;
  }
}

window.full = await mount('full');
if (mode === 'dual') {
  window.minimal = await mount('minimal');
}
if (mode === 'legacy') {
  const { installChoices } = await import('./legacy');
  installChoices(window.full.registry);
}
