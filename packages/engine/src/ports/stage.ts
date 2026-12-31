import type { Intent, Stage } from '../runtime/commands.js';
import type { Cancel } from '../session/lifecycle.js';

export interface StageDriver {
  commit(stage: Readonly<Stage>, restoring: boolean): void;
  start?(intent: Intent, complete: () => void): Cancel | void;
  applyEffects?(): void;
  settleText?(): void;
  dispose?(): void;
}

export interface MediaDriver {
  play(intent: Intent, complete: () => void): Cancel | void;
  dispose?(): void;
}

export interface PresentationOptions {
  stage?: StageDriver;
  media?: MediaDriver;
  textDelay?: number;
  autoDelay?: number;
  onIntent?(intent: Intent): void;
  onUserAdvance?(): void;
  onUnlock?(sceneId: string): void;
}
