import type { Choice, GameSession, SaveSummary } from '../session.js';
import type { ComponentType } from 'react';

export type Panel = 'save' | 'load' | 'options' | 'backlog' | 'flowchart' | 'extra';

export interface Navigation {
  open(panel: Panel): void;
  close(): void;
}

export interface ChoiceProps {
  model: Choice;
  actions: Pick<GameSession, 'choose'>;
}

export interface TitleProps {
  model: {
    title: string;
    canContinue: boolean;
    panels: readonly Panel[];
  };
  actions: Pick<Navigation, 'open'> & {
    start(): void;
    resume(): void;
  };
}

export interface TextboxProps {
  model: {
    speaker: string;
    segments: readonly string[];
    isRead: boolean;
    performing: boolean;
    textDelay: number;
    blocked: boolean;
  };
  actions: Pick<GameSession, 'advance'>;
}

export interface ControlsProps {
  model: {
    auto: boolean;
    fast: boolean;
    canPrevious?: boolean;
    canAdvance?: boolean;
    panels: readonly Panel[];
  };
  actions: Pick<Navigation, 'open'> &
    Pick<GameSession, 'setAuto' | 'setFast'> & {
      quickSave(): void;
      quickLoad(): void;
      previous?(): void;
      advance?(): void;
    };
}

export interface MenuProps {
  model: { active: Panel; panels: readonly Panel[] };
  actions: Navigation;
}

export interface SaveProps {
  model: {
    mode: 'save' | 'load';
    page: number;
    pageSize: number;
    summaries: readonly SaveSummary[];
    busy: boolean;
    error?: string;
  };
  actions: {
    selectPage(page: number): void;
    selectSlot(slot: number): void;
  };
}

export interface Setting {
  key: string;
  label: string;
  min: number;
  max: number;
  step?: number;
  initial: number;
}

export interface OptionsProps {
  model: {
    settings: readonly Setting[];
    values: Readonly<Record<string, unknown>>;
    busy: boolean;
  };
  actions: { change(key: string, value: number): void };
}

export interface BacklogProps {
  model: readonly { speaker: string; text: string }[];
  actions: { rewind(index: number): void };
}

export interface FlowNode {
  chart: string;
  node: string;
  label: string;
}

export interface FlowchartProps {
  model: readonly (FlowNode & { unlocked: boolean })[];
  actions: { jump(chart: string, node: string): void };
}

export interface Artwork {
  kind: 'cg' | 'bgm';
  name: string;
  url: string;
  series: string;
  locked?: boolean;
}

export interface ExtraProps {
  model: readonly Artwork[];
  actions: { preview(item: Artwork): void; stop(): void };
}

export interface Dialog {
  title: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm(): void | Promise<void>;
  onCancel?(): void;
}

export interface DialogProps {
  model: Pick<Dialog, 'title' | 'confirmText' | 'cancelText'>;
  actions: { confirm(): void; cancel(): void };
}

export interface ScreenPropsMap {
  title: TitleProps;
  textbox: TextboxProps;
  choose: ChoiceProps;
  save: SaveProps;
  load: SaveProps;
  options: OptionsProps;
  flowchart: FlowchartProps;
  menuPanel: MenuProps;
  backlog: BacklogProps;
  extra: ExtraProps;
  bottomControlPanel: ControlsProps;
  globalDialog: DialogProps;
}

export type ScreenId = keyof ScreenPropsMap;
export type ScreenComponent<K extends ScreenId> = ComponentType<ScreenPropsMap[K]>;

export interface ScreenPart {
  id: string;
  name: string;
  selector: string;
  allowLayoutEdit: boolean;
  kind?: 'container' | 'text';
  stateHostSelector?: string;
}

export interface ScreenMetadata {
  name?: string;
  parts?: readonly ScreenPart[];
  css?: string;
}

export interface Variant<K extends ScreenId> extends ScreenMetadata {
  component: ScreenComponent<K>;
}

export type Preset = {
  [K in ScreenId]?: Record<string, ScreenComponent<K>>;
};
