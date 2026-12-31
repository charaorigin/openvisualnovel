import { useCallback, useLayoutEffect, useMemo, useState, useSyncExternalStore } from 'react';
import type { PropsWithChildren } from 'react';
import type { Dialog, Panel } from '../registry/contracts.js';
import {
  GameContext,
  InterfaceContext,
  type GameContextValue,
  type GameOptions,
} from './context.js';

export type GameProviderProps = PropsWithChildren<
  Omit<GameContextValue, 'options'> & {
    options?: GameOptions;
  }
>;

const defaults: GameOptions = {};
const noSubscription = () => () => {};

export function GameProvider({
  engine,
  registry,
  options = defaults,
  children,
}: GameProviderProps) {
  const languages = options.languages ?? engine.languages;
  const readLanguage = () => engine.getSnapshot().language;
  const selected = useSyncExternalStore(
    languages?.length ? engine.subscribe : noSubscription,
    readLanguage,
    readLanguage,
  );
  const controlled = options.onLanguageChange && options.language;
  const language = controlled ?? selected ?? options.language ?? languages?.[0]?.code ?? 'zh-CN';
  const game = useMemo(
    () => ({ engine, registry, options: { ...options, language, languages } }),
    [engine, registry, options, language, languages],
  );
  const [panel, setPanel] = useState<Panel | null>(null);
  const [dialog, showDialog] = useState<Dialog | null>(null);
  const [error, setError] = useState<string>();
  const paused = Boolean(panel || dialog);

  useLayoutEffect(() => {
    if (!paused) {
      return;
    }

    const previous = engine.getSnapshot();
    if (previous.auto) {
      engine.setAuto(false);
    }
    if (previous.fast) {
      engine.setFast(false);
    }

    return () => {
      // A successful restore replaces the stage and resets playback mode.
      if (engine.getSnapshot().stage !== previous.stage) {
        return;
      }
      if (previous.auto) {
        engine.setAuto(true);
      }
      if (previous.fast) {
        engine.setFast(true);
      }
    };
  }, [engine, paused]);

  const report = useCallback((reason: unknown) => {
    setError(reason instanceof Error ? reason.message : String(reason));
  }, []);

  const run = useCallback(
    async (operation: () => void | Promise<void>) => {
      try {
        await operation();
      } catch (reason) {
        report(reason);
      }
    },
    [report],
  );

  const ui = useMemo(
    () => ({
      panel,
      dialog,
      showDialog,
      open: setPanel,
      close: () => setPanel(null),
      run,
      report,
    }),
    [panel, dialog, run, report],
  );

  return (
    <GameContext.Provider value={game}>
      <InterfaceContext.Provider value={ui}>
        <div className="ovn" lang={language}>
          {children}
          {error && (
            <div className="ovn-error" role="alert">
              {error}
              <button type="button" onClick={() => setError(undefined)}>
                ×
              </button>
            </div>
          )}
        </div>
      </InterfaceContext.Provider>
    </GameContext.Provider>
  );
}
