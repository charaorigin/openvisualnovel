// Keep registrations local to one player. Undoing an older override must never
// displace the current one or resurrect an override that has already been removed.
export function createRegistry(preset = {}) {
  const screens = new Map();
  const selected = new Map();

  function register(screen, variant, factory, { replace = false } = {}) {
    if (!screen || !variant || typeof factory !== 'function') {
      throw new TypeError('Expected screen, variant and component factory');
    }
    if (!screens.has(screen)) screens.set(screen, new Map());
    const entries = screens.get(screen);
    const stack = entries.get(variant) ?? [];
    if (stack.length && !replace) throw Error('Duplicate screen ' + screen + '/' + variant);

    const entry = { variant, factory };
    stack.push(entry);
    entries.set(variant, stack);
    return () => {
      const index = stack.indexOf(entry);
      if (index < 0) return;
      stack.splice(index, 1);
      if (!stack.length) entries.delete(variant);
    };
  }

  function install(variants) {
    for (const [screen, entries] of Object.entries(variants)) {
      for (const [id, factory] of Object.entries(entries)) register(screen, id, factory);
    }
  }

  function resolve(screen, variant = selected.get(screen)) {
    const entries = screens.get(screen);
    if (!entries?.size) throw Error('Missing screen ' + screen);
    const stack = entries.get(variant) ?? entries.get('default') ?? entries.values().next().value;
    return stack.at(-1);
  }

  function select(screen, variant) {
    selected.set(screen, variant);
    return resolve(screen);
  }

  install(preset);
  return { register, install, select, resolve };
}
