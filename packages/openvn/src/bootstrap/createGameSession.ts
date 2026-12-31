import {
  createEngine,
  type Catalog,
  type BootTask,
  type Engine,
} from '@charaorigin/openvn-engine';
import { createBrowserResources, indexedStorage } from '@charaorigin/openvn-engine/browser';
import type { GameOptions, Panel } from '@charaorigin/openvn-react';
import { createPixiStage } from '@charaorigin/openvn-react/pixi';
import type { ResolvedGame } from '../config/resolveGame';
import { createMedia } from '../adapters/media';
import { captureSteam, bindHost } from '../adapters/host';
import { looseGame } from '../adapters/looseGame';
import { staticGame } from '../adapters/staticGame';

interface Flowchart {
  id: string;
  nodes: { id: string; data: { sceneName: string; label: string } }[];
}

interface StoryNode {
  chart: string;
  node: string;
  scene: string;
  label: string;
}

async function readNodes(catalog: Catalog): Promise<StoryNode[]> {
  const data = await catalog.readJson<{ flowcharts: Flowchart[] }>('flowchart.json');
  const nodes: StoryNode[] = [];
  for (const chart of data.flowcharts) {
    for (const { id, data } of chart.nodes) {
      if (data.sceneName) {
        nodes.push({
          chart: chart.id,
          node: id,
          scene: data.sceneName,
          label: data.label,
        });
      }
    }
  }
  return nodes;
}

export function createGameSession(
  root: HTMLElement,
  config: ResolvedGame,
  prepareScreens: (catalog: Catalog, task: BootTask) => Promise<void>,
) {
  const { gameId, manifestUrl } = config;
  const source = config.staticManifest
    ? staticGame(gameId, config.staticManifest)
    : config.loose
      ? looseGame(gameId)
      : createBrowserResources({ gameId, manifestUrl });
  const steam = captureSteam();

  function resources(): Catalog {
    if (!engine.resources) {
      throw Error('游戏资源尚未挂载');
    }
    return engine.resources;
  }

  const stage = createPixiStage(resources);
  const media = createMedia(root, resources);
  const nodes: StoryNode[] = [];
  const options: GameOptions = { nodes, preview: media.preview };
  const style = document.createElement('style');
  root.append(style);

  function applySettings() {
    const { volume = 100, fontSize = 100 } = engine.getPlayerData().optionData;
    media.setVolume(Number(volume));
    root.style.setProperty('--player-font', Number(fontSize) * 0.01125 + 'rem');
  }

  async function prepareTitle(catalog: Catalog, task: BootTask) {
    const globals = engine.getPlayerData().globalGameVar;
    const panels: Panel[] = ['save', 'load', 'options', 'backlog'];
    if (globals.Enable_Appreciation !== false) {
      panels.push('extra');
    }
    nodes.length = 0;
    if (globals.Enable_flowchart && catalog.has('flowchart.json')) {
      const entries = await readNodes(catalog);
      task.assertCurrent();
      nodes.push(...entries);
      panels.push('flowchart');
    }
    const css = catalog.has('userStyleSheet.css')
      ? await catalog.readText('userStyleSheet.css')
      : '';
    task.assertCurrent();
    task.onCancel(stage.clearTitle);
    const titleImage = String(globals.Title_img ?? '');
    await stage.showTitle(catalog, titleImage);
    task.assertCurrent();
    await prepareScreens(catalog, task);
    task.assertCurrent();
    style.textContent = css;
    root.classList.toggle('has-title-image', Boolean(titleImage));
    options.title = String(globals.Game_name ?? 'OpenVN');
    document.title = options.title;
    options.panels = panels;
    applySettings();
    void steam.initialize(String(globals.Steam_AppID ?? '')).catch(console.warn);
  }

  const engine: Engine = createEngine({
    source,
    storage: indexedStorage(),
    editor: import.meta.env.DEV,
    stage: stage.driver,
    textDelay: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 32,
    thumbnail: stage.thumbnail,
    media: media.driver,
    flowchart: nodes,
    onIntent: steam.onIntent,
    prepareTitle,
    onOptionsChanged: applySettings,
  });

  function bind() {
    const unbind = bindHost(root, engine, media.unlock);
    return () => {
      unbind();
      style.remove();
    };
  }

  return { engine, options, stage, bind };
}
