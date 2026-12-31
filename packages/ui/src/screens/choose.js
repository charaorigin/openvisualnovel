import { element, button, component } from '../components/dom.js';

import { labelsFor } from '../components/labels.js';

export function createChoices(root, actions) {
  const list = element('div', 'ovn-choices');
  list.role = 'group';
  const buttons = new Map();
  let request;

  function reset() {
    for (const item of buttons.values()) item.onclick = null;
    buttons.clear();
    list.replaceChildren();
  }

  function update(model) {
    const { requestId, label, options } = model;
    const focused = document.activeElement;
    const oldIndex = Array.from(list.children).indexOf(focused);
    const changed = request !== requestId;
    if (changed) {
      reset();
      request = requestId;
    }
    list.setAttribute('aria-label', label || labelsFor(model).choose);
    if (label) list.dataset.label = label;
    else delete list.dataset.label;
    const keep = new Set(options.map((item) => item.id));
    for (const [id, node] of buttons) {
      if (!keep.has(id)) {
        node.onclick = null;
        node.remove();
        buttons.delete(id);
      }
    }
    options.forEach(({ id, text, disabled }, index) => {
      let node = buttons.get(id);
      if (!node) {
        node = button(text, () => {
          if (request === requestId && buttons.get(id) === node && !node.disabled) {
            actions.choose(requestId, id);
          }
        });
        buttons.set(id, node);
      }
      if (node.textContent !== text) node.textContent = text;
      node.disabled = Boolean(disabled);
      const target = list.children[index];
      if (node !== target) list.insertBefore(node, target ?? null);
    });

    if (oldIndex >= 0 || changed) {
      if (list.contains(focused) && !focused.disabled) {
        focused.focus();
      } else {
        const start = changed ? 0 : Math.max(0, oldIndex);
        const items = Array.from(list.children);
        const next = items
          .slice(start)
          .concat(items.slice(0, start))
          .find((item) => !item.disabled);
        next?.focus();
      }
    }
  }

  return component(root, list, update, reset);
}
