import type { BootTask, Catalog } from '@charaorigin/openvn-engine';
import { createScreenRegistry, type ScreenId } from '@charaorigin/openvn-react';
import { defaultPreset, optionalVariants } from '@charaorigin/openvn-react/screens';
import {
  checkTemplateCompatibility,
  type LegacyTemplate,
} from '@charaorigin/openvn-react/legacy';
import type { ResolvedGame } from '../config/resolveGame';

declare const __OPENVN_CUSTOM__: boolean;

export function createPresets(game: ResolvedGame) {
  const registry = createScreenRegistry();
  registry.install(defaultPreset);
  registry.install(optionalVariants);

  async function prepare(catalog: Catalog, task: BootTask) {
    const template = await catalog.readJson<LegacyTemplate>('template/template.json');
    task.assertCurrent();
    if (!checkTemplateCompatibility(template).compatible) {
      return;
    }
    for (const [key, id] of Object.entries(template.screens ?? {})) {
      const screen = key as ScreenId;
      const path = key + '/' + id;
      if (__OPENVN_CUSTOM__ && (game.loose || game.authors?.includes(path))) {
        try {
          const { loadAuthor } = await import('./author');
          task.assertCurrent();
          await loadAuthor(registry, catalog, template, screen, id, task);
        } catch (error) {
          // A cancelled boot must never change the next session's selection.
          task.assertCurrent();
          console.warn('无法加载模板界面，回退到内置界面', path, error);
          registry.select(screen, undefined, 'template');
        }
      } else {
        registry.select(screen, id, 'template');
      }
    }
  }
  return { registry, prepare };
}
