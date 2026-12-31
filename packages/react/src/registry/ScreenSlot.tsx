import { useEffect, useState } from 'react';
import type { GameView } from '../session.js';
import { useBootState } from '../hooks/useBootState.js';
import { useGameSnapshot } from '../hooks/useGameSnapshot.js';
import { useGameContext, useGameUI } from '../provider/context.js';
import { FocusScope } from '../components/FocusScope.js';
import type { Panel, ScreenId } from './contracts.js';
import { RenderScreen } from './RenderScreen.js';
import { SaveBinding } from './SaveBinding.js';
import {
  BacklogBinding,
  ExtraBinding,
  FlowchartBinding,
  OptionsBinding,
} from './PanelBindings.js';

export interface ScreenSlotProps {
  screen: ScreenId;
}

const defaultPanels: Panel[] = ['save', 'load', 'options', 'backlog', 'flowchart', 'extra'];

function TitleBinding({ panels }: { panels: Panel[] }) {
  const { engine, options } = useGameContext();
  const { open, run, report } = useGameUI();
  const [latest, setLatest] = useState<number>();

  useEffect(() => {
    let mounted = true;
    engine.listSaves().then(
      (saves) => {
        if (mounted) {
          const sorted = [...saves].sort((left, right) =>
            right.saveTime.localeCompare(left.saveTime),
          );
          setLatest(sorted[0]?.slot);
        }
      },
      (reason) => {
        if (mounted) {
          report(reason);
        }
      },
    );
    return () => {
      mounted = false;
    };
  }, [engine, report]);

  function resume() {
    if (latest !== undefined) {
      run(() => engine.load(latest));
    }
  }

  return (
    <RenderScreen
      screen="title"
      data={{
        model: { title: options.title ?? '', canContinue: latest !== undefined, panels },
        actions: { open, start: () => run(engine.start), resume },
      }}
    />
  );
}

function ReadySlot({ screen, view }: ScreenSlotProps & { view: GameView }) {
  const { engine, options } = useGameContext();
  const ui = useGameUI();
  const playing = view.phase === 'playing';
  const panels = (options.panels ?? defaultPanels).filter((panel) => {
    if (panel === 'flowchart') {
      return Boolean(options.nodes?.length);
    }
    if (panel === 'backlog' || panel === 'save') {
      return playing;
    }
    return true;
  });
  const blocked = Boolean(view.input || ui.panel || ui.dialog);
  const navigation = { open: ui.open, close: ui.close };

  switch (screen) {
    case 'title':
      if (view.phase === 'title') {
        return <TitleBinding panels={panels} />;
      }
      return null;

    case 'choose':
      if (!view.choice) {
        return null;
      }
      return (
        <RenderScreen
          screen="choose"
          data={{
            model: view.choice,
            actions: {
              choose(requestId, id) {
                return !blocked && engine.choose(requestId, id);
              },
            },
          }}
        />
      );

    case 'textbox': {
      if (!playing || view.stage?.isDisableTextbox) {
        return null;
      }
      const model = {
        speaker: view.stage?.showName ?? '',
        segments: view.dialog,
        isRead: Boolean(view.isRead),
        textDelay: view.textDelay ?? 0,
        performing: Boolean(view.performing),
        blocked: Boolean(blocked || view.choice || view.busy || view.error),
      };
      return (
        <RenderScreen
          screen="textbox"
          data={{ model, actions: { advance: engine.advance } }}
        />
      );
    }

    case 'bottomControlPanel': {
      if (!playing && view.phase !== 'ended') {
        return null;
      }
      // A completed line is already in history. Choices and endings add no entry.
      const count = view.backlogLength ?? engine.getBacklog().length;
      const previous = count - (view.choice || !playing ? 1 : 2);
      const canPrevious = !blocked && !view.busy && previous >= 0;
      const canAdvance = playing && !blocked && !view.choice && !view.busy && !view.error;
      return (
        <RenderScreen
          screen={screen}
          data={{
            model: { auto: Boolean(view.auto), fast: view.fast, panels, canPrevious, canAdvance },
            actions: {
              previous: () => {
                if (canPrevious) ui.run(() => engine.rewind(previous));
              },
              advance: () => {
                if (canAdvance) engine.advance();
              },
              open: ui.open,
              setFast: engine.setFast,
              setAuto: engine.setAuto,
              quickSave: () => ui.run(engine.quickSave),
              quickLoad: () => ui.run(engine.quickLoad),
            },
          }}
        />
      );
    }

    case 'globalDialog': {
      const dialog = ui.dialog;
      if (!dialog) {
        return null;
      }
      const { title, confirmText, cancelText, onCancel, onConfirm } = dialog;
      function cancel() {
        ui.showDialog(null);
        if (onCancel) {
          ui.run(onCancel);
        }
      }
      function confirm() {
        ui.showDialog(null);
        ui.run(onConfirm);
      }
      return (
        <FocusScope close={cancel}>
          <RenderScreen
            screen={screen}
            data={{ model: { title, confirmText, cancelText }, actions: { confirm, cancel } }}
          />
        </FocusScope>
      );
    }

    case 'menuPanel':
      if (ui.panel) {
        return (
          <RenderScreen
            screen={screen}
            data={{ model: { active: ui.panel, panels }, actions: navigation }}
          />
        );
      }
      return null;
    case 'save':
    case 'load':
      return ui.panel === screen ? <SaveBinding key={screen} screen={screen} /> : null;
    case 'options':
      return ui.panel === screen ? <OptionsBinding /> : null;
    case 'backlog':
      return ui.panel === screen ? <BacklogBinding /> : null;
    case 'flowchart':
      return ui.panel === screen ? <FlowchartBinding /> : null;
    case 'extra':
      return ui.panel === screen ? <ExtraBinding /> : null;
  }
}

export function ScreenSlot({ screen }: ScreenSlotProps) {
  const boot = useBootState();
  const view = useGameSnapshot();
  if (boot.phase !== 'ready') {
    return null;
  }
  return <ReadySlot screen={screen} view={view} />;
}
