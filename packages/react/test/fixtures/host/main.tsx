import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import {
  GameProvider,
  GameScreens,
  ScreenSlot,
  Loading,
  useGameUI,
  createScreenRegistry,
} from '@charaorigin/openvn-react';
import {
  defaultPreset,
  optionalVariants,
  minimalPreset,
  CardChoices,
} from '@charaorigin/openvn-react/screens';
import '@charaorigin/openvn-react/styles.css';
import { mockSession } from './mock.js';

const mode = new URLSearchParams(location.search).get('mode');

function DemoDialog() {
  const { showDialog } = useGameUI();
  return (
    <button type="button" onClick={() => showDialog({ title: '退出预览？', onConfirm() {} })}>
      弹窗
    </button>
  );
}

function mount(id: 'full' | 'minimal') {
  const registry = createScreenRegistry();
  const engine = mockSession(mode);
  const full = id === 'full';
  const root = createRoot(document.getElementById(id)!);
  if (full) {
    registry.install(defaultPreset);
    registry.install(optionalVariants);
  } else {
    registry.install(minimalPreset);
    registry.register('choose', 'cards', CardChoices);
    registry.select('choose', 'cards');
  }

  flushSync(() => {
    root.render(
      <StrictMode>
        <GameProvider
          engine={engine}
          registry={registry}
          options={{ title: '灯塔', language: full ? 'zh-CN' : 'en' }}
        >
          {full ? (
            <>
              {mode === 'dialog' && <DemoDialog />}
              <GameScreens />
            </>
          ) : (
            <>
              <Loading />
              <ScreenSlot screen="textbox" />
              <ScreenSlot screen="choose" />
            </>
          )}
        </GameProvider>
      </StrictMode>,
    );
  });

  async function start() {
    await engine.boot();
    if (!full) {
      await engine.start();
    }
  }

  async function dispose() {
    root.unmount();
    await engine.dispose();
  }

  return { registry, engine, start, dispose };
}

const full = mount('full');
const minimal = mount('minimal');
const hosts = { full, minimal };
Object.assign(window, { hosts });
await Promise.all([full.start(), minimal.start()]);

if (mode === 'legacy') {
  const { installExamples } = await import('./templates.js');
  installExamples(full.registry);
}
