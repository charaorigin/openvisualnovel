import type { ScreenRegistry } from '@charaorigin/openvn-react';
import {
  installGlobalUiSdk,
  loadLegacyScreen,
  mapChoiceProps,
} from '@charaorigin/openvn-react/legacy';

export function installExamples(registry: ScreenRegistry) {
  installGlobalUiSdk();
  const base = new URL('../legacy/', document.baseURI);
  const load = async (kind: string) => {
    const template = await fetch(new URL('current.json', base)).then(
      (response) => response.json(),
    );
    let filename = kind === 'jsx' ? 'jsx.js' : 'choice.js';
    if (kind === 'broken') {
      filename = 'broken.js';
    }
    return loadLegacyScreen(registry, template, 'choose', {
      module: async () => {
        if (kind === 'missing') {
          throw new Error('Missing template');
        }
        const url = new URL(filename, base).href;
        return import(/* @vite-ignore */ url);
      },
      mapProps: mapChoiceProps,
      async style() {
        if (kind === 'slow') {
          await new Promise<void>((resolve) => {
            Object.assign(window, { releaseStyle: resolve });
          });
          return '.fixture-item { color: red; }';
        }
        return '.fixture-item { color: rgb(12, 81, 76); }';
      },
      async metadata() {
        return {
          name: kind,
          parts: [{ id: kind, name: kind, selector: '.fixture-item', allowLayoutEdit: true }],
        };
      },
    });
  };
  Object.assign(window, { loadExample: load });
}
