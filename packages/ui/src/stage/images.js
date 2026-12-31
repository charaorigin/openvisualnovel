function transform(value) {
  if (typeof value === 'object') return value ?? {};
  try {
    return JSON.parse(value) ?? {};
  } catch {
    return {};
  }
}

function position(layer, args, override) {
  const initial = transform(args.transform);
  const final = transform(override);
  const x = final.position?.x ?? initial.position?.x;
  const y = final.position?.y ?? initial.position?.y;
  const anchor = args.left ? 25 : args.right ? 75 : 50;
  layer.toggleAttribute('data-side', anchor !== 50);
  layer.style.left = (Number.isFinite(x) ? (100 * x) / 1920 : anchor) + '%';
  layer.style.top = (Number.isFinite(y) ? (100 * y) / 1080 : 50) + '%';
  const scale = final.scale ?? initial.scale ?? {};
  const rotation = Number(final.rotation ?? initial.rotation ?? 0);
  layer.style.transform =
    'translate(-50%, -50%) rotate(' +
    rotation +
    'rad) scale(' +
    Number(scale.x ?? 1) +
    ', ' +
    Number(scale.y ?? 1) +
    ')';
  layer.style.opacity = String(final.alpha ?? initial.alpha ?? 1);
}

export function imageId(folder, file) {
  const name = file.replace(/^(?:\.\/)?game\//, '');
  return name.startsWith(folder + '/') ? name : folder + '/' + name;
}

// A layer owns at most one visible lease and one decoding lease. Replacing
// the pending request never clears the last successfully decoded image.
export function createLayer(root, key) {
  const node = document.createElement('div');
  node.dataset.layer = key;
  node.className = key === 'background' ? 'ovn-background' : 'ovn-figure';
  root.append(node);
  let current;
  let pending;

  function cancelPending() {
    pending?.lease.release();
    pending = undefined;
  }

  async function decode(item) {
    try {
      item.image.src = item.lease.url;
      await item.image.decode();
    } catch (error) {
      if (pending !== item) return;
      cancelPending();
      throw error;
    }
    if (pending !== item) return;
    pending = undefined;
    node.replaceChildren(item.image);
    current?.lease.release();
    current = item;
  }

  function show(catalog, id, args = {}, override) {
    position(node, args, override);
    if (pending?.id === id) return pending.ready;
    cancelPending();
    if (current?.id === id) return;
    const image = new Image();
    image.alt = '';
    const item = { id, image, lease: catalog.acquireUrl(id) };
    pending = item;
    item.ready = decode(item);
    return item.ready;
  }

  function destroy() {
    cancelPending();
    current?.lease.release();
    current = undefined;
    node.remove();
  }

  return { node, show, destroy };
}
