import { Application, BaseTexture, Sprite, Texture } from 'pixi.js';
import type { ImageLease, PixiResources, PixiScene } from './contracts.js';
import { createWeather } from './weather.js';

interface Layer {
  id: string;
  lease: ImageLease;
  sprite: Sprite;
  position: number;
}

// Match the stage aspect ratio within the original rendering budget.
function screenSize(container: HTMLElement) {
  const { clientWidth, clientHeight } = container;
  if (!clientWidth || !clientHeight) return { width: 1920, height: 1080 };
  const scale = Math.min(1920 / clientWidth, 1080 / clientHeight);
  return {
    width: Math.max(1, Math.round(clientWidth * scale)),
    height: Math.max(1, Math.round(clientHeight * scale)),
  };
}

function imageId(folder: 'background' | 'figure', file: string) {
  const name = file.replace(/^(?:\.\/)?game\//, '');
  if (name.startsWith(folder + '/')) {
    return name;
  }
  return folder + '/' + name;
}

function figurePosition(args: Readonly<Record<string, unknown>>) {
  if (args.left) {
    return 0.25;
  }
  if (args.right) {
    return 0.75;
  }
  return 0.5;
}

export function createRenderer(container: HTMLElement, resources: () => PixiResources) {
  const layers = new Map<string, Layer>();
  const intro = document.createElement('div');
  intro.className = 'ovn-pixi-intro';
  container.append(intro);
  let app: Application | undefined;
  let weather: ReturnType<typeof createWeather> | undefined;

  function layout(key: string, { sprite, position }: Layer) {
    if (!app || sprite.texture === Texture.EMPTY) return;
    const { width, height } = app.screen;
    const background = key === 'background';
    const slotWidth = position === 0.5 ? width : width / 2;
    const fit = background ? Math.max : Math.min;
    // Keep width-limited portraits near the dialogue box without cropping them.
    const alignY = background ? 0.5 : 0.75;
    sprite.anchor.set(0.5, alignY);
    sprite.position.set(width * position, height * alignY);
    sprite.scale.set(fit(slotWidth / sprite.texture.width, height / sprite.texture.height));
  }

  const observer = new ResizeObserver(() => {
    if (!app || !container.clientWidth || !container.clientHeight) return;
    const { width, height } = screenSize(container);
    if (width === app.screen.width && height === app.screen.height) return;
    app.renderer.resize(width, height);
    for (const [key, layer] of layers) layout(key, layer);
    app.render();
  });

  function ensureApplication() {
    if (app) {
      return app;
    }
    app = new Application({ ...screenSize(container), backgroundAlpha: 0, autoStart: false });
    app.view.classList.add('ovn-pixi-canvas');
    app.stage.sortableChildren = true;
    weather = createWeather(app);
    container.prepend(app.view);
    observer.observe(container);
    return app;
  }

  function remove(key: string) {
    const layer = layers.get(key);
    if (!layer) {
      return;
    }
    layers.delete(key);
    const ownsTexture = layer.sprite.texture !== Texture.EMPTY;
    layer.sprite.destroy({ texture: ownsTexture, baseTexture: ownsTexture });
    layer.lease.release();
  }

  async function show(key: string, catalog: PixiResources, id: string, position = 0.5) {
    const existing = layers.get(key);
    if (existing?.id === id) {
      existing.position = position;
      layout(key, existing);
      return;
    }
    remove(key);
    if (!id || id.endsWith('/none')) {
      return;
    }
    const player = ensureApplication();
    const lease = catalog.acquireUrl(id);
    const image = new Image();
    const sprite = new Sprite();
    const layer = { id, lease, sprite, position };
    layers.set(key, layer);
    image.src = lease.url;
    try {
      await image.decode();
      if (layers.get(key) !== layer) {
        return;
      }
      sprite.texture = new Texture(new BaseTexture(image));
      layout(key, layer);
      sprite.zIndex = key === 'background' ? -1 : 0;
      player.stage.addChild(sprite);
      player.render();
    } catch (error) {
      if (layers.get(key) !== layer) {
        return;
      }
      remove(key);
      throw error;
    }
  }

  function commit(stage: PixiScene) {
    const player = ensureApplication();
    intro.textContent = '';
    const active = new Set<string>();

    function display(key: string, id: string, position?: number) {
      active.add(key);
      void show(key, resources(), id, position).catch(console.error);
    }

    if (stage.bgName) {
      display('background', imageId('background', stage.bgName));
    }

    let effect = '';
    for (const [key, intent] of Object.entries(stage.layers)) {
      if (key.startsWith('figure:') && intent.content) {
        const position = figurePosition(intent.args);
        display(key, imageId('figure', intent.content), position);
      }
      if (key.startsWith('pixi:')) {
        effect = intent.content;
      }
    }

    for (const key of layers.keys()) {
      if (!active.has(key)) {
        remove(key);
      }
    }
    // Side-by-side portraits leave space for choices above them on narrow stages.
    player.view.toggleAttribute(
      'data-side-figures',
      [...layers.values()].some((layer) => layer.position !== 0.5),
    );
    weather?.set(effect);
    player.render();
  }

  async function showTitle(catalog: PixiResources, name: string) {
    if (name) {
      await show('background', catalog, imageId('background', name));
    }
  }

  function clearTitle() {
    remove('background');
    app?.render();
  }

  function showIntro(content: string) {
    intro.textContent = content.split('|').join('\n');
  }

  function thumbnail() {
    if (!app) {
      return '';
    }
    app.render();
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 180;
    const scale = Math.min(canvas.width / app.screen.width, canvas.height / app.screen.height);
    const width = app.screen.width * scale;
    const height = app.screen.height * scale;
    canvas
      .getContext('2d')
      ?.drawImage(
        app.view,
        (canvas.width - width) / 2,
        (canvas.height - height) / 2,
        width,
        height,
      );
    return canvas.toDataURL('image/jpeg', 0.75);
  }

  function destroy() {
    observer.disconnect();
    weather?.clear();
    for (const key of layers.keys()) {
      remove(key);
    }
    app?.destroy(true, { children: true });
    intro.remove();
  }

  return { commit, showTitle, clearTitle, showIntro, thumbnail, destroy };
}
