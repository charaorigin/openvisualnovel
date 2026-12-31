import { createLayer, imageId } from './images.js';
import { animateLayer } from './animation.js';

function targetKey({ command, args }) {
  const target =
    args.target ??
    args.id ??
    args.figureId ??
    (args.left ? 'left' : args.right ? 'right' : 'center');
  return command === 'changeBg' || target === 'bg' ? 'background' : 'figure:' + target;
}

export function createDomStage(resources) {
  const layers = new Map();
  const animations = new Map();
  const leaving = new Set();
  let scene;
  let intro;
  let disposed = false;

  function remove(key) {
    leaving.delete(key);
    layers.get(key)?.destroy();
    layers.delete(key);
  }

  function show(key, catalog, id, args, transform) {
    if (!layers.has(key)) layers.set(key, createLayer(scene, key));
    leaving.delete(key);
    return layers.get(key).show(catalog, id, args, transform);
  }

  function commit(stage, restoring = false) {
    if (restoring) {
      for (const animation of animations.values()) animation.cancel();
    }
    intro.textContent = '';
    const active = new Set();
    async function display(key, folder, file, args, transform) {
      if (!file || file === 'none') return;
      active.add(key);
      await show(key, resources(), imageId(folder, file), args, transform);
    }

    const { layers: intents = {} } = stage;
    void display(
      'background',
      'background',
      stage.bgName,
      {},
      intents['setTransform:bg']?.content,
    ).catch(console.error);
    for (const [key, intent] of Object.entries(intents)) {
      if (!key.startsWith('figure:')) continue;
      const transform = intents['setTransform:' + key.slice(7)]?.content;
      void display(key, 'figure', intent.content, intent.args, transform).catch(console.error);
    }
    for (const key of layers.keys()) {
      if (active.has(key)) continue;
      animations.get(key)?.cancel();
      if (restoring) remove(key);
      else leaving.add(key);
    }
    // Engine calls start synchronously after commit. Keep outgoing layers for
    // that one turn so a fade-out can take ownership of their cleanup.
    queueMicrotask(() => {
      for (const key of leaving) {
        if (!animations.has(key)) remove(key);
      }
    });
  }

  function start(intent, complete) {
    const { command, content, args } = intent;
    if (command === 'intro') intro.textContent = content.split('|').join('\n');
    const duration = Number(args.duration);
    if (
      !['changeBg', 'changeFigure', 'changeFigureDiff'].includes(command) ||
      !Number.isFinite(duration) ||
      duration <= 0
    )
      return;
    const key = targetKey(intent);
    animations.get(key)?.cancel();
    const layer = layers.get(key);
    if (!layer) return;
    const opacity = Number(layer.node.style.opacity);
    const frames = { opacity: leaving.has(key) ? [opacity, 0] : [0, opacity] };
    const transition = animateLayer(layer.node, frames, duration, complete, () => {
      animations.delete(key);
      if (leaving.has(key)) remove(key);
    });
    animations.set(key, transition);
    return transition.cancel;
  }

  function detach() {
    for (const animation of animations.values()) animation.cancel();
    for (const key of layers.keys()) remove(key);
    scene?.remove();
    scene = undefined;
    intro = undefined;
  }

  function mount(root) {
    if (disposed || scene) throw Error('DOM stage unavailable');
    scene = document.createElement('div');
    scene.dataset.openvn = '';
    scene.className = 'ovn-dom-stage';
    intro = document.createElement('div');
    intro.className = 'ovn-dom-intro';
    scene.append(intro);
    root.append(scene);
    const mounted = scene;
    return () => {
      if (scene === mounted) detach();
    };
  }

  async function thumbnail() {
    if (!scene?.clientWidth || !scene.clientHeight) return '';
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 180;
    const ctx = canvas.getContext('2d');
    const bounds = scene.getBoundingClientRect();
    const scale = Math.min(canvas.width / bounds.width, canvas.height / bounds.height);
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(scale, scale);
    ctx.translate(-bounds.width / 2, -bounds.height / 2);
    ctx.rect(0, 0, bounds.width, bounds.height);
    ctx.clip();
    for (const [key, { node }] of layers) {
      const image = node.firstChild;
      if (!image) continue;
      const rect = image.getBoundingClientRect();
      // drawImage ignores the CSS object-fit applied to the layer.
      const background = key === 'background';
      const fit = background ? Math.max : Math.min;
      const ratio = fit(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
      const width = image.naturalWidth * ratio;
      const height = image.naturalHeight * ratio;
      ctx.drawImage(
        image,
        rect.left - bounds.left + (rect.width - width) / 2,
        rect.top - bounds.top + (rect.height - height) * (background ? 0.5 : 0.75),
        width,
        height,
      );
    }
    return canvas.toDataURL('image/jpeg', 0.75);
  }

  return {
    mount,
    thumbnail,
    driver: {
      commit,
      start,
      dispose() {
        disposed = true;
        detach();
      },
    },
    async showTitle(catalog, name) {
      if (name) await show('background', catalog, imageId('background', name));
    },
    clearTitle() {
      remove('background');
    },
    skip() {
      for (const animation of [...animations.values()]) animation.finish();
    },
  };
}
