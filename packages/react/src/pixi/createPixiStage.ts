import type { PixiResources, PixiStage } from './contracts.js';
import { createRenderer } from './renderer.js';

export function createPixiStage(resources: () => PixiResources): PixiStage {
  let renderer: ReturnType<typeof createRenderer> | undefined;
  let disposed = false;

  function current() {
    if (!renderer) {
      throw Error('请先挂载 StageView，再启动游戏');
    }
    return renderer;
  }

  function detach() {
    renderer?.destroy();
    renderer = undefined;
  }

  return {
    mount(container) {
      if (disposed) {
        throw Error('Pixi 舞台已销毁');
      }
      if (renderer) {
        throw Error('同一 Pixi 舞台只能挂载到一个容器');
      }

      const mounted = createRenderer(container, resources);
      renderer = mounted;
      // React StrictMode 会重复执行挂载与清理。只有引擎销毁才结束整个会话。
      return () => {
        if (renderer === mounted) {
          detach();
        }
      };
    },

    driver: {
      commit(scene) {
        current().commit(scene);
      },
      start(intent) {
        if (intent.command === 'intro') {
          current().showIntro(intent.content);
        }
      },
      dispose() {
        disposed = true;
        detach();
      },
    },

    showTitle(catalog, name) {
      return current().showTitle(catalog, name);
    },
    clearTitle() {
      renderer?.clearTitle();
    },
    async thumbnail() {
      return renderer?.thumbnail() ?? '';
    },
  };
}
