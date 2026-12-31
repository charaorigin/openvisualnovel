import { createElement, useId, useState, useSyncExternalStore } from 'react';
import type { ScreenId, ScreenPropsMap } from './contracts.js';
import type { Entry } from './createScreenRegistry.js';
import { useGameContext, useGameUI } from '../provider/context.js';
import { ScreenBoundary } from './ScreenBoundary.js';
import { useLabels } from '../hooks/useLabels.js';

interface RenderProps<K extends ScreenId> {
  screen: K;
  data: ScreenPropsMap[K];
}

function VariantView<K extends ScreenId>({
  screen,
  data,
  entry,
}: RenderProps<K> & { entry: Entry<K> }) {
  const scope = useId();
  return (
    <div
      className="ovn-screen"
      data-screen={screen}
      data-variant={entry.id}
      data-scope={scope}
      data-parts={entry.parts?.map((part) => part.id).join(' ')}
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        if (event.key !== 'Tab' && event.key !== 'Escape') {
          event.stopPropagation();
        }
      }}
    >
      {entry.css && (
        <style>{'@scope ([data-scope="' + scope + '"]) {' + entry.css + '}'}</style>
      )}
      {createElement(entry.component, data)}
    </div>
  );
}

export function RenderScreen<K extends ScreenId>({ screen, data }: RenderProps<K>) {
  const { registry } = useGameContext();
  const { report } = useGameUI();
  const slot = registry.slot(screen);
  const entry = useSyncExternalStore(slot.subscribe, slot.getSnapshot, slot.getSnapshot);
  const label = useLabels();
  const [attempt, setAttempt] = useState(0);

  function errorPage(retry: () => void) {
    return (
      <div role="alert" className="ovn-error">
        {screen}
        <button type="button" onClick={retry}>
          {label('retry')}
        </button>
      </div>
    );
  }

  function fallback() {
    const builtIn = slot.fallback();
    if (!builtIn || builtIn === entry) {
      return errorPage(() => setAttempt((value) => value + 1));
    }
    return (
      <ScreenBoundary key={builtIn.revision} fallback={errorPage}>
        <VariantView screen={screen} data={data} entry={builtIn} />
      </ScreenBoundary>
    );
  }

  if (!entry) {
    return errorPage(() => {
      slot.retry()?.catch(report);
      setAttempt((value) => value + 1);
    });
  }

  return (
    <ScreenBoundary key={entry.revision + '-' + attempt} fallback={fallback}>
      <VariantView screen={screen} data={data} entry={entry} />
    </ScreenBoundary>
  );
}
