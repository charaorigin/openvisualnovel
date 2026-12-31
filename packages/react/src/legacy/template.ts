import { createElement, type ComponentType } from 'react';
import type { ScreenId, ScreenPart, ScreenPropsMap } from '../registry/contracts.js';
import type { ScreenRegistry } from '../registry/createScreenRegistry.js';

export interface LegacyTemplate {
  name?: string;
  uiMode?: string;
  uiApiVersion?: string | number;
  'openvn-version'?: string;
  screens?: Partial<Record<ScreenId, string>>;
}

export function checkTemplateCompatibility(template: LegacyTemplate) {
  if (template.uiMode === 'legacy' || (!template.screens && template.uiMode !== 'custom')) {
    return { compatible: false, reason: 'legacy-template' } as const;
  }

  if (template.uiApiVersion !== undefined) {
    if (/^1(?:\.0(?:\.0)?)?$/.test(String(template.uiApiVersion))) {
      return { compatible: true, protocol: 1 } as const;
    }
  } else if (template['openvn-version'] === '1.0.0') {
    return { compatible: true, protocol: 1 } as const;
  }

  return { compatible: false, reason: 'version-mismatch' } as const;
}

interface LegacyModule<P> {
  default?: ComponentType<P>;
  Screen?: ComponentType<P>;
  parts?: ScreenPart[];
  defaultCssText?: string;
}

export interface LegacySource<K extends ScreenId, P extends object> {
  module(): Promise<LegacyModule<P>>;
  style?(): Promise<string>;
  metadata?(): Promise<{ name?: string; parts?: ScreenPart[] }>;
  mapProps(props: ScreenPropsMap[K]): P;
}

export async function loadLegacyScreen<K extends ScreenId, P extends object>(
  registry: ScreenRegistry,
  template: LegacyTemplate,
  screen: K,
  source: LegacySource<K, P>,
) {
  const compatibility = checkTemplateCompatibility(template);
  const id = template.screens?.[screen];
  if (!compatibility.compatible || !id) {
    registry.select(screen, undefined, 'template');
    return false;
  }

  return registry.load(
    screen,
    id,
    async () => {
      const [module, style, metadata] = await Promise.all([
        source.module(),
        source.style?.(),
        source.metadata?.(),
      ]);
      const Component = module.default ?? module.Screen;
      if (!Component) {
        throw new Error('Missing external screen: ' + screen);
      }

      return {
        name: metadata?.name,
        css: style ?? module.defaultCssText,
        parts: metadata?.parts ?? module.parts,
        component: (props: ScreenPropsMap[K]) =>
          createElement(Component, source.mapProps(props)),
      };
    },
    'template',
  );
}
