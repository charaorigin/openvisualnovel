import { button, component, element, modal } from '../components/dom.js';

import { labelsFor } from '../components/labels.js';

function panelLinks(nav, actions) {
  const links = new Map();
  return (panels, labels, active) => {
    for (const [key, node] of links) {
      if (!panels.includes(key)) {
        node.onclick = null;
        node.remove();
        links.delete(key);
      }
    }
    for (const key of panels) {
      if (!links.has(key)) {
        const link = button(labels[key], () => actions.open(key));
        nav.append(link);
        links.set(key, link);
      }
      links.get(key).textContent = labels[key];
      if (active) links.get(key).setAttribute('aria-pressed', String(active === key));
    }
  };
}

export function createTitle(root, actions) {
  const title = element('section', 'ovn-title');
  const heading = element('h1');
  const nav = element('nav');
  const start = button('', actions.start);
  const resume = button('', actions.resume);
  nav.append(start, resume);
  title.append(heading, nav);
  const links = panelLinks(nav, actions);
  return component(root, title, (model) => {
    const labels = labelsFor(model);
    start.textContent = labels.start;
    resume.textContent = labels.resume;
    heading.textContent = model.title;
    resume.disabled = !model.canContinue;
    links(model.panels, labels);
  });
}

export function createMenuPanel(root, actions) {
  const nav = element('nav', 'ovn-tabs');
  const close = button('', actions.close);
  nav.append(close);
  const links = panelLinks(nav, actions);
  return component(root, nav, (model) => {
    const labels = labelsFor(model);
    close.textContent = labels.close;
    links(model.panels, labels, model.active);
  });
}

export function createBottomControlPanel(root, actions) {
  const nav = element('nav', 'ovn-controls');
  const tools = element('div', 'ovn-tools');
  const menu = element('div', 'ovn-actions');
  const toggle = button('', () => expand(menu.hidden));
  const settings = button('', () => actions.open('options'));
  const auto = button('', () => actions.setAuto(auto.getAttribute('aria-pressed') !== 'true'));
  const fast = button('', () => actions.setFast(fast.getAttribute('aria-pressed') !== 'true'));
  const quickSave = button('', actions.quickSave);
  const quickLoad = button('', actions.quickLoad);
  const steps = element('div', 'ovn-steps');
  const previous = button('', actions.previous);
  const next = button('', actions.advance);
  toggle.className = 'ovn-toggle';
  settings.className = 'ovn-settings-link';
  auto.className = 'ovn-auto';
  fast.className = 'ovn-fast';
  previous.className = 'ovn-prev';
  next.className = 'ovn-next';
  menu.append(quickSave, quickLoad);
  tools.append(toggle, settings, auto, fast, menu);
  steps.append(previous, next);
  nav.append(tools);
  if (actions.previous || actions.advance) nav.append(steps);
  const links = panelLinks(menu, actions);

  function outside(event) {
    if (!tools.contains(event.target)) expand(false);
  }
  function expand(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      document.addEventListener('pointerdown', outside, true);
      document.addEventListener('focusin', outside);
    } else {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside);
    }
  }
  function close() {
    expand(false);
    toggle.focus();
  }
  expand(false);
  tools.onkeydown = (event) => {
    if (event.key === 'Escape' && !menu.hidden) {
      event.stopPropagation();
      close();
    }
  };
  function select(event) {
    if (!menu.hidden && event.target instanceof HTMLButtonElement && event.target !== toggle)
      close();
  }
  tools.addEventListener('click', select, true);

  function update(model) {
    const labels = labelsFor(model);
    for (const [node, text] of [
      [toggle, labels.controls],
      [settings, labels.options],
      [previous, labels.previousLine],
      [next, labels.nextLine],
    ]) {
      node.title = text;
      node.setAttribute('aria-label', text);
    }
    settings.hidden = !model.panels.includes('options');
    previous.disabled = !actions.previous || !model.canPrevious;
    next.disabled = !actions.advance || model.canAdvance === false;
    auto.textContent = labels.auto;
    fast.textContent = labels.fast;
    quickSave.textContent = labels.quickSave;
    quickLoad.textContent = labels.quickLoad;
    auto.setAttribute('aria-pressed', String(model.auto));
    fast.setAttribute('aria-pressed', String(model.fast));
    links(
      model.panels.filter((panel) => panel !== 'options'),
      labels,
    );
  }
  return component(root, nav, update, () => {
    expand(false);
    tools.onkeydown = null;
    tools.removeEventListener('click', select, true);
  });
}

export function createGlobalDialog(root, actions) {
  const popup = modal(root, actions.cancel);
  const title = element('h2');
  const confirm = button('', actions.confirm);
  const cancel = button('', actions.cancel);
  popup.dialog.append(title, confirm, cancel);
  return component(
    root,
    popup.dialog,
    (model) => {
      popup.dialog.setAttribute('aria-label', model.title);
      title.textContent = model.title;
      const labels = labelsFor(model);
      confirm.textContent = model.confirmText || labels.confirm;
      cancel.textContent = model.cancelText || labels.cancel;
      popup.open();
      // Slot replacement prepares the first update in a detached container.
      if (!popup.dialog.isConnected) queueMicrotask(popup.open);
    },
    popup.destroy,
  );
}
