import { useLayoutEffect, useRef } from 'react';
import { useGameSnapshot } from '../hooks/useGameSnapshot.js';
import { useBootState } from '../hooks/useBootState.js';
import { useEngine } from '../hooks/useEngine.js';
import { useLabels } from '../hooks/useLabels.js';
import { useGameContext, useGameUI } from '../provider/context.js';
import { ScreenSlot } from '../registry/ScreenSlot.js';
import { FocusScope } from './FocusScope.js';
import { InputDialog } from './InputDialog.js';
import { LanguageSelector } from './LanguageSelector.js';
import { Loading } from './Loading.js';

export function GameScreens() {
  const ui = useGameUI();
  const { options } = useGameContext();
  const view = useGameSnapshot();
  const boot = useBootState();
  const engine = useEngine();
  const label = useLabels();
  const scene = useRef<HTMLDivElement>(null);
  const changeLanguage = options.onLanguageChange ?? engine.setLanguage;
  const blocked = Boolean(ui.panel || ui.dialog || view.input);

  useLayoutEffect(() => {
    const root = scene.current;
    if (!root || blocked) {
      return;
    }
    if (document.activeElement === document.body || root.contains(document.activeElement)) {
      const first = root.querySelector<HTMLElement>(
        '[data-screen="choose"] button:enabled, [data-screen="title"] button:enabled',
      );
      (first ?? root).focus();
    }
  }, [boot.phase, view.phase, view.choice]);

  if (boot.phase !== 'ready') {
    return <Loading />;
  }

  return (
    <>
      <div
        className="ovn-scene"
        ref={scene}
        tabIndex={-1}
        aria-hidden={blocked}
        onClickCapture={(event) => {
          if (blocked) {
            event.stopPropagation();
          }
        }}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget || blocked || view.choice || event.repeat) {
            return;
          }
          if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            engine.advance();
          }
        }}
      >
        {view.phase === 'title' && !!options.languages?.length && options.language && (
          <LanguageSelector
            languages={options.languages}
            language={options.language}
            label={label('language')}
            disabled={blocked || view.busy || !!view.error || !changeLanguage}
            onChange={(code) => ui.run(() => changeLanguage?.(code))}
          />
        )}
        <ScreenSlot screen="title" />
        <ScreenSlot screen="textbox" />
        <ScreenSlot screen="choose" />
        <ScreenSlot screen="bottomControlPanel" />
        {view.error && (
          <div className="ovn-error" role="alert">
            {view.error}
            <button type="button" onClick={() => ui.run(engine.retryScene)}>
              {label('retry')}
            </button>
          </div>
        )}
      </div>
      {ui.panel && (
        <FocusScope close={ui.close}>
          <section className="ovn-menu">
            <ScreenSlot screen="menuPanel" />
            <ScreenSlot screen={ui.panel} />
          </section>
        </FocusScope>
      )}
      <InputDialog />
      <ScreenSlot screen="globalDialog" />
    </>
  );
}
