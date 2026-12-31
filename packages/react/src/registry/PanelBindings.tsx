import { useEffect, useRef, useState } from 'react';
import { useEngine } from '../hooks/useEngine.js';
import { useLabels } from '../hooks/useLabels.js';
import { useGameContext, useGameUI } from '../provider/context.js';
import type { Artwork } from './contracts.js';
import { RenderScreen } from './RenderScreen.js';

export function OptionsBinding() {
  const { engine, options } = useGameContext();
  const ui = useGameUI();
  const label = useLabels();
  const [busy, setBusy] = useState(false);
  const settings = options.settings ?? [
    { key: 'fontSize', label: label('fontSize'), min: 75, max: 150, initial: 100 },
    { key: 'volume', label: label('volume'), min: 0, max: 100, initial: 100 },
  ];

  async function change(key: string, value: number) {
    const setting = settings.find((item) => item.key === key);
    if (!setting || !Number.isFinite(value) || busy) {
      return;
    }
    const bounded = Math.max(setting.min, Math.min(value, setting.max));
    setBusy(true);
    try {
      await engine.updateOptions({ [key]: bounded });
    } finally {
      setBusy(false);
    }
  }

  return (
    <RenderScreen
      screen="options"
      data={{
        model: { settings, values: engine.getPlayerData().optionData, busy },
        actions: { change: (key, value) => ui.run(() => change(key, value)) },
      }}
    />
  );
}

export function BacklogBinding() {
  const engine = useEngine();
  const ui = useGameUI();
  const items = engine.getBacklog().map(({ nowStageState }) => ({
    speaker: nowStageState.showName,
    text: nowStageState.showText,
  }));

  function rewind(index: number) {
    ui.run(async () => {
      await engine.rewind(index);
      ui.close();
    });
  }
  return <RenderScreen screen="backlog" data={{ model: items, actions: { rewind } }} />;
}

export function FlowchartBinding() {
  const { engine, options } = useGameContext();
  const ui = useGameUI();
  const [keys, setKeys] = useState<string[]>([]);
  const { report } = ui;

  useEffect(() => {
    let current = true;
    async function readNodes() {
      try {
        await engine.idle();
        const unlocked = await engine.unlockedNodes();
        if (current) {
          setKeys(unlocked);
        }
      } catch (error) {
        if (current) {
          report(error);
        }
      }
    }
    void readNodes();
    return () => {
      current = false;
    };
  }, [engine, report]);

  const nodes = (options.nodes ?? []).map((item) => ({
    ...item,
    unlocked: keys.includes(item.chart + '-' + item.node),
  }));

  function jump(chart: string, node: string) {
    if (keys.includes(chart + '-' + node)) {
      ui.run(async () => {
        await engine.loadNode(chart, node);
        ui.close();
      });
    }
  }
  return <RenderScreen screen="flowchart" data={{ model: nodes, actions: { jump } }} />;
}

export function ExtraBinding() {
  const { engine, options } = useGameContext();
  const { run } = useGameUI();
  const release = useRef<() => void>();
  const { cg, bgm } = engine.getPlayerData().appreciationData;
  const items: Artwork[] = [
    ...cg.map((item) => ({ ...item, kind: 'cg' as const, locked: !options.preview })),
    ...bgm.map((item) => ({ ...item, kind: 'bgm' as const, locked: !options.preview })),
  ];

  function stop() {
    release.current?.();
    release.current = undefined;
  }

  useEffect(() => stop, []);

  function preview(item: Artwork) {
    if (item.locked) {
      return;
    }
    run(() => {
      stop();
      release.current = options.preview?.(item);
    });
  }

  return <RenderScreen screen="extra" data={{ model: items, actions: { preview, stop } }} />;
}
