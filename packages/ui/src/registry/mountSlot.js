// Factories can prepare asynchronously. Only the latest successful update owns
// the live DOM and may forward actions, even if a plugin retained an old handler.
export function mountSlot(root, registry, screen, actions = {}) {
  let active;
  let previousFocus;
  let generation = 0;
  let destroyed = false;

  function release(old) {
    if (!old) return;
    try {
      old.component.destroy();
    } finally {
      old.host.remove();
    }
  }

  function clear() {
    const old = active;
    active = undefined;
    release(old);
    if (previousFocus?.isConnected) previousFocus.focus();
    previousFocus = undefined;
  }

  function focus(host) {
    if (screen === 'choose' || screen === 'title' || screen === 'globalDialog') {
      host.querySelector('button:enabled')?.focus();
    }
  }

  async function update(model, variant) {
    if (destroyed) return;
    const request = ++generation;
    if (model == null) {
      clear();
      return;
    }
    const entry = registry.resolve(screen, variant);
    if (active?.entry === entry) {
      if (active.model !== model) {
        const current = active;
        current.component.update(model);
        current.model = model;
      }
      return;
    }

    const host = document.createElement('div');
    host.dataset.openvn = '';
    host.dataset.screen = screen;
    host.dataset.variant = entry.variant;
    const guarded = {};
    for (const [name, action] of Object.entries(actions)) {
      guarded[name] = (...args) => {
        if (active?.host !== host) return;
        // The preview can be stopped during teardown even after the slot
        // has revoked the old component's access to the host.
        if (screen === 'extra' && name === 'preview') {
          const release = action(...args);
          return typeof release === 'function' ? release : actions.stop;
        }
        if (name === 'choose' && args[0] !== active.model.requestId) return false;
        return action(...args);
      };
    }

    let component;
    try {
      const created = entry.factory(host, guarded);
      component = created?.then ? await created : created;
      if (request !== generation) {
        component.destroy();
        return;
      }
      component.update(model);
    } catch (error) {
      component?.destroy();
      if (request === generation) throw error;
      return;
    }

    const old = active;
    if (!old && (screen === 'choose' || screen === 'globalDialog'))
      previousFocus = document.activeElement;
    active = { host, component, entry, model };
    if (old) {
      old.host.replaceWith(host);
      release(old);
    } else {
      root.append(host);
    }
    focus(host);
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    generation++;
    clear();
  }

  return { update, destroy };
}
