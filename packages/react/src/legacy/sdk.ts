import React from 'react';
import ReactDOM from 'react-dom';
import * as jsxRuntime from 'react/jsx-runtime';
import * as icons from '@icon-park/react';
import { css, cx, keyframes, injectGlobal } from '@emotion/css';
import type { ScreenId, ScreenPart } from '../registry/contracts.js';

function resolveScreenAssetUrl(path: string, base?: string | null) {
  if (!base || !path || path.startsWith('#')) {
    return path;
  }
  return new URL(path, new URL(base, document.baseURI)).href;
}

function useScreenParts(screen: ScreenId, parts: ScreenPart[], defaultCssText: string) {
  // The registry commits metadata and styles with the matching component.
  return {
    rootProps: {
      'data-openvn-screen': screen,
      className: 'ovn-legacy-' + screen,
    },
  };
}

function parseRichTextLines(text: string) {
  return text.split(/(?<!\\)\|/).map((line) => {
    const unescaped = line.replace(/\\([|:;,\\.])/g, '$1');
    return [{ text: unescaped }];
  });
}

function renderRichTextLines(text: string) {
  return parseRichTextLines(text).map((line) => line.map((token) => token.text));
}

function renderRichText(text: string) {
  return renderRichTextLines(text).map((line, index) =>
    React.createElement(
      React.Fragment,
      { key: index },
      index > 0 && React.createElement('br'),
      line,
    ),
  );
}

export interface LegacySdk {
  readonly version: string;
  readonly react: typeof React;
  readonly reactDom: typeof ReactDOM;
  readonly jsxRuntime: typeof jsxRuntime;
  readonly icons: typeof icons;
  readonly emotion: {
    css: typeof css;
    cx: typeof cx;
    keyframes: typeof keyframes;
    injectGlobal: typeof injectGlobal;
  };
  resolveScreenAssetUrl: typeof resolveScreenAssetUrl;
  resolveAssetUrl: typeof resolveScreenAssetUrl;
  useScreenParts: typeof useScreenParts;
  parseRichTextLines: typeof parseRichTextLines;
  renderRichTextLines: typeof renderRichTextLines;
  renderRichText: typeof renderRichText;
}

export function createLegacySdk(): LegacySdk {
  return Object.freeze({
    version: '1.0.0',
    react: React,
    reactDom: ReactDOM,
    jsxRuntime,
    icons,
    emotion: { css, cx, keyframes, injectGlobal },
    resolveScreenAssetUrl,
    resolveAssetUrl: resolveScreenAssetUrl,
    useScreenParts,
    parseRichTextLines,
    renderRichTextLines,
    renderRichText,
  });
}

export function installGlobalUiSdk(sdk?: LegacySdk | (() => LegacySdk)): LegacySdk {
  const host = globalThis as typeof globalThis & { __OPENVN_UI_SDK__?: LegacySdk };
  if (host.__OPENVN_UI_SDK__ !== undefined) {
    return host.__OPENVN_UI_SDK__;
  }
  const installed = typeof sdk === 'function' ? sdk() : sdk ?? createLegacySdk();
  Object.defineProperty(host, '__OPENVN_UI_SDK__', { value: installed, configurable: true });
  return installed;
}
