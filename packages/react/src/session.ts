/** Structural port implemented by the host. Only fields used by the views are required. */
export interface ExternalStore<T> {
  subscribe(listener: () => void): () => void;
  getSnapshot(): T;
}

export type BootPhase =
  | 'idle'
  | 'manifest'
  | 'cache'
  | 'download'
  | 'verify'
  | 'unpack'
  | 'mount'
  | 'initialize'
  | 'ready'
  | 'cancelled'
  | 'error';

export interface BootState {
  phase: BootPhase;
  completed: number;
  total?: number;
  unit?: 'bytes' | 'files' | 'packs';
  error?: { at: BootPhase; message: string; retryable: boolean };
}

export interface Choice {
  readonly requestId: string;
  readonly label: string;
  readonly options: readonly {
    readonly id: string;
    readonly text: string;
    readonly disabled: boolean;
  }[];
}

export interface InputRequest {
  requestId: string;
  title: string;
  buttonText: string;
  defaultValue: string;
  ruleText: string;
}

export interface LanguageOption {
  readonly code: string;
  readonly label: string;
}

export interface GameView {
  language?: string;
  phase: 'idle' | 'title' | 'playing' | 'ended';
  sceneId: string | null;
  backlogLength?: number;
  dialog: readonly string[];
  choice: Choice | null;
  input?: InputRequest | null;
  stage?: { showName: string; isDisableTextbox: boolean };
  auto?: boolean;
  fast: boolean;
  performing?: boolean;
  isRead?: boolean;
  textDelay?: number;
  busy?: boolean;
  error?: string | null;
}

export interface SaveSummary {
  slot: number;
  sceneId: string;
  text: string;
  previewImage: string;
  saveTime: string;
}

interface GalleryItem {
  name: string;
  url: string;
  series: string;
}

export interface GameSession extends ExternalStore<GameView> {
  readonly bootState: ExternalStore<BootState> & {
    cancel(): void;
    retry(): Promise<void>;
  };
  readonly languages?: readonly LanguageOption[];
  setLanguage?(code: string): Promise<void>;
  start(): Promise<void>;
  advance(): void;
  choose(requestId: string, optionId: string): boolean;
  submitInput(requestId: string, value: string): boolean;
  setAuto(enabled: boolean): void;
  setFast(enabled: boolean): void;
  retryScene(): Promise<void>;
  idle(): Promise<void>;
  save(slot: number): Promise<void>;
  load(slot: number): Promise<void>;
  listSaves(): Promise<SaveSummary[]>;
  quickSave(): Promise<void>;
  quickLoad(): Promise<void>;
  getBacklog(): readonly { nowStageState: { showText: string; showName: string } }[];
  rewind(index: number): Promise<void>;
  unlockedNodes(): Promise<string[]>;
  loadNode(chart: string, node: string): Promise<void>;
  getPlayerData(): {
    optionData: Readonly<Record<string, unknown>>;
    appreciationData: { cg: readonly GalleryItem[]; bgm: readonly GalleryItem[] };
  };
  updateOptions(values: Record<string, unknown>): Promise<void>;
}
