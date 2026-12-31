import { StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { StageView } from '@charaorigin/openvn-react';
import { createPixiStage } from '@charaorigin/openvn-react/pixi';
import '@charaorigin/openvn-react/styles.css';

const acquired: string[] = [];
const released: string[] = [];
const catalog = {
  acquireUrl(id: string) {
    acquired.push(id);
    const svg = id.startsWith('figure/')
      ? `
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="32">
        <rect width="24" height="32" fill="#ff0000"/>
      </svg>
    `
      : `
      <svg xmlns="http://www.w3.org/2000/svg" width="64" height="36">
        <rect width="64" height="36" fill="#008877"/>
        <rect width="16" height="36" fill="#0000ff"/>
      </svg>
    `;
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    return {
      url,
      release() {
        released.push(id);
        URL.revokeObjectURL(url);
      },
    };
  },
};

const stage = createPixiStage(() => catalog);
const root = createRoot(document.getElementById('host')!);
flushSync(() => {
  root.render(
    <StrictMode>
      <div className="ovn">
        <StageView stage={stage} />
      </div>
    </StrictMode>,
  );
});

async function run() {
  const cancelled = stage.showTitle(catalog, 'cancelled.svg');
  stage.clearTitle();
  await cancelled;
  await stage.showTitle(catalog, 'title.svg');
  stage.driver.commit({
    bgName: './game/background/title.svg',
    layers: {
      'figure:left': { command: 'changeFigure', content: 'hero.svg', args: { left: true } },
      'pixi:rain': { command: 'pixiPerform', content: 'rain', args: {} },
    },
  });
  stage.driver.start({ command: 'intro', content: '第一幕|雨夜', args: {} });
  const preview = new Image();
  preview.src = await stage.thumbnail();
  await preview.decode();
  document.body.append(preview);
}

function dispose() {
  root.unmount();
  stage.driver.dispose();
  return { acquired, released };
}

Object.assign(window, { disposePixi: dispose, pixiStage: stage });
void run();
