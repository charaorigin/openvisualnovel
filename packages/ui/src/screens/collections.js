import { button, component, element } from '../components/dom.js';

import { labelsFor } from '../components/labels.js';

function collection(root, render, stop) {
  const list = element('section', 'ovn-collection');
  return component(
    root,
    list,
    (model) => {
      const items = Array.isArray(model) ? model : model.items;
      const labels = labelsFor(model);
      for (const node of list.children) node.onclick = null;
      list.replaceChildren(...items.map((item, index) => render(item, index, labels)));
      if (stop) list.append(button(labels.stop, stop));
    },
    stop,
  );
}

export function createBacklog(root, actions) {
  return collection(root, ({ speaker, text }, index) =>
    button([speaker, text].filter(Boolean).join(' · '), () => actions.rewind(index)),
  );
}

export function createFlowchart(root, actions) {
  return collection(root, ({ label, unlocked, chart, node }) => {
    const jump = button(label, () => actions.jump(chart, node));
    jump.disabled = !unlocked;
    return jump;
  });
}

export function createExtra(root, actions) {
  let release;
  function stop() {
    release?.();
    release = undefined;
  }
  return collection(
    root,
    (item, index, labels) => {
      const preview = button(item.locked ? labels.locked : item.name, () => {
        stop();
        const cleanup = actions.preview(item);
        release = typeof cleanup === 'function' ? cleanup : actions.stop;
      });
      preview.disabled = Boolean(item.locked);
      return preview;
    },
    stop,
  );
}
