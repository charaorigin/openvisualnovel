import type { BootTask, Catalog } from '@charaorigin/openvn-engine';
import type {
  ScreenId,
  ScreenRegistry,
  ScreenPart,
  ScreenPropsMap,
} from '@charaorigin/openvn-react';
import { defaultPreset, optionalVariants } from '@charaorigin/openvn-react/screens';
import {
  createLegacySdk,
  installGlobalUiSdk,
  loadLegacyScreen,
  type LegacyTemplate,
  mapChoiceProps,
  mapTitleProps,
  mapTextboxProps,
  mapDialogProps,
  mapSaveProps,
} from '@charaorigin/openvn-react/legacy';

interface Metadata {
  name: string;
  entry: string;
  api?: 'react';
  style?: string;
  parts?: ScreenPart[];
}

function createAuthorSdk() {
  const screens: Record<string, unknown> = {};
  for (const preset of [defaultPreset, optionalVariants]) {
    for (const [slot, variants] of Object.entries(preset)) {
      for (const [id, component] of Object.entries(variants)) {
        screens[slot + '/' + id] = component;
      }
    }
  }
  return { ...createLegacySdk(), screens };
}

const mappings = {
  title: mapTitleProps,
  choose: mapChoiceProps,
  textbox: mapTextboxProps,
  globalDialog: mapDialogProps,
  save: mapSaveProps,
  load: mapSaveProps,
};

export async function loadAuthor<K extends ScreenId>(
  registry: ScreenRegistry,
  catalog: Catalog,
  template: LegacyTemplate,
  screen: K,
  id: string,
  task: BootTask,
) {
  const base = 'template/screens/' + screen + '/' + id + '/';
  const metadata = await catalog.readJson<Metadata>(base + 'openvn-screen.json');
  task.assertCurrent();
  installGlobalUiSdk(createAuthorSdk);
  const compiled = base + 'openvn-compiled.css';
  const css = catalog.has(compiled) ? compiled : metadata.style && base + metadata.style;
  const map = mappings[screen as keyof typeof mappings] as
    | ((props: ScreenPropsMap[K]) => object)
    | undefined;

  await loadLegacyScreen(registry, template, screen, {
    async module() {
      const lease = catalog.acquireUrl(base + metadata.entry);
      try {
        const module = await import(/* @vite-ignore */ lease.url);
        task.assertCurrent();
        if (!module.default && !module.Screen) {
          throw Error('Missing UI SDK screen or component: ' + screen + '/' + id);
        }
        return module;
      } finally {
        lease.release();
      }
    },
    metadata: async () => metadata,
    style: css
      ? async () => {
          const text = await catalog.readText(css);
          task.assertCurrent();
          return text;
        }
      : undefined,
    mapProps: (props) => (metadata.api === 'react' || !map ? props : map(props)),
  });
}
