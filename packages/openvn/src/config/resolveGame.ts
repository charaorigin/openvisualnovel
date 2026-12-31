import type { Manifest } from '@charaorigin/openvn-engine';

export interface GameConfig {
  gameId: string;
  ui: 'react';
  stage: 'pixi';
  manifestUrl?: string;
  staticManifest?: Manifest;
  loose?: boolean;
  single?: boolean;
  authors?: string[];
}

export function resolveGame(input: GameConfig, base: string) {
  if (!input.gameId?.trim()) {
    throw Error('缺少作品 ID');
  }
  if (input.ui !== 'react' || input.stage !== 'pixi') {
    throw Error('不支持的界面或舞台');
  }
  if ((input.loose || input.staticManifest) && !input.single) {
    return Object.freeze({ ...input, manifestUrl: '' });
  }
  if (!input.manifestUrl) {
    throw Error('缺少资源清单地址');
  }
  let url: URL;
  try {
    url = input.single ? new URL(input.manifestUrl) : new URL(input.manifestUrl, base);
  } catch {
    throw Error('资源清单地址无效');
  }
  const local =
    url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  const desktop =
    !input.single &&
    base.startsWith('app://game/') &&
    url.protocol === 'app:' &&
    url.host === 'game';
  if (url.username || url.password || (!local && !desktop && url.protocol !== 'https:')) {
    throw Error('请使用 HTTPS 资源清单地址');
  }
  return Object.freeze({ ...input, manifestUrl: url.href });
}

export type ResolvedGame = ReturnType<typeof resolveGame>;
