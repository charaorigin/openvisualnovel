import type { StageMount } from '../components/StageView.js';

export interface ImageLease {
  readonly url: string;
  release(): void;
}

export interface PixiResources {
  acquireUrl(id: string): ImageLease;
}

export interface PixiIntent {
  readonly command: string;
  readonly content: string;
  readonly args: Readonly<Record<string, unknown>>;
}

export interface PixiScene {
  readonly bgName: string;
  readonly layers: Readonly<Record<string, PixiIntent>>;
}

// 只声明渲染所需的字段，独立使用组件包时无需安装 Engine。
export interface PixiStage extends StageMount {
  driver: {
    commit(scene: PixiScene): void;
    start(intent: PixiIntent): void;
    dispose(): void;
  };
  showTitle(catalog: PixiResources, name: string): Promise<void>;
  clearTitle(): void;
  thumbnail(): Promise<string>;
}
