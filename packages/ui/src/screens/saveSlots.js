import { button, component, element } from '../components/dom.js';

import { labelsFor } from '../components/labels.js';

export function createSaveSlots(root, actions) {
  const section = element('section');
  const grid = element('div', 'ovn-slots');
  const error = element('p');
  error.role = 'alert';
  const pages = element('nav', 'ovn-tabs');
  const number = element('span');
  let page = 1;
  const rendered = new WeakMap();
  const previous = button('', () => actions.selectPage(page - 1));
  const next = button('', () => actions.selectPage(page + 1));
  pages.append(previous, number, next);
  section.append(grid, error, pages);

  function update(model) {
    const { mode, busy, summaries, pageSize } = model;
    const labels = labelsFor(model);
    let locale;
    try {
      [locale] = Intl.getCanonicalLocales(model.language);
    } catch {
      // A host may use internal language IDs instead of locale tags.
    }
    previous.textContent = labels.previous;
    next.textContent = labels.next;
    page = model.page;
    previous.disabled = page <= 1;
    number.textContent = String(page);
    section.setAttribute('aria-busy', String(busy));
    error.textContent = model.error ?? '';
    const first = (page - 1) * pageSize;
    if (grid.childElementCount !== pageSize || grid.dataset.page !== String(page)) {
      for (const node of grid.children) node.onclick = null;
      grid.replaceChildren();
      grid.dataset.page = page;
      for (let index = 0; index < pageSize; index++) {
        const slot = first + index;
        grid.append(button('', () => actions.selectSlot(slot)));
      }
    }
    const bySlot = new Map(summaries.map((item) => [item.slot, item]));
    Array.from(grid.children).forEach((node, index) => {
      const slot = first + index;
      const item = bySlot.get(slot);
      node.disabled = busy || (mode === 'load' && !item);
      const cached = rendered.get(node);
      if (
        cached &&
        cached.item === item &&
        cached.language === model.language &&
        cached.empty === labels.empty
      )
        return;
      rendered.set(node, { item, language: model.language, empty: labels.empty });
      const label = String(slot + 1).padStart(2, '0');
      node.replaceChildren(
        element('strong', '', label),
        element('span', '', item?.text || labels.empty),
      );
      if (item?.previewImage) {
        const image = element('img');
        image.src = item.previewImage;
        image.alt = '';
        node.append(image);
      }
      if (item)
        node.append(element('time', '', new Date(item.saveTime).toLocaleString(locale)));
    });
  }

  return component(root, section, update);
}
