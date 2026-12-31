import { useEffect, useRef, useState } from 'react';
import type { SaveSummary } from '../session.js';
import { useEngine } from '../hooks/useEngine.js';
import { useGameUI } from '../provider/context.js';
import { RenderScreen } from './RenderScreen.js';

const pageSize = 10;

export function SaveBinding({ screen }: { screen: 'save' | 'load' }) {
  const engine = useEngine();
  const ui = useGameUI();
  const [page, setPage] = useState(1);
  const [summaries, setSummaries] = useState<SaveSummary[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<string>();
  const generation = useRef(0);

  useEffect(() => {
    const request = ++generation.current;
    setBusy(true);
    setError(undefined);
    engine.listSaves().then(
      (items) => {
        if (request === generation.current) {
          setSummaries(items);
          setBusy(false);
        }
      },
      (reason) => {
        if (request === generation.current) {
          setError(String(reason));
          setBusy(false);
        }
      },
    );
    return () => {
      generation.current++;
    };
  }, [engine, page]);

  async function selectSlot(slot: number) {
    if (busy) {
      return;
    }

    const request = ++generation.current;
    setBusy(true);
    setError(undefined);
    try {
      if (screen === 'load') {
        await engine.load(slot);
        if (request === generation.current) {
          ui.close();
        }
        return;
      }

      await engine.save(slot);
      const updated = await engine.listSaves();
      if (request === generation.current) {
        setSummaries(updated);
      }
    } catch (reason) {
      if (request === generation.current) {
        setError(String(reason));
      }
    } finally {
      if (request === generation.current) {
        setBusy(false);
      }
    }
  }

  const first = (page - 1) * pageSize;
  const visible = summaries.filter(
    (item) => item.slot >= first && item.slot < first + pageSize,
  );

  return (
    <RenderScreen
      screen={screen}
      data={{
        model: { mode: screen, summaries: visible, page, pageSize, busy, error },
        actions: { selectPage: setPage, selectSlot },
      }}
    />
  );
}
