import { button, component, element } from './dom.js';
import { labelsFor } from './labels.js';

let nextId = 0;

export function createLanguageSelector(root, actions) {
  const wrapper = element('div', 'ovn-language');
  const trigger = button('', () => {
    trigger.focus({ preventScroll: true });
    highlight(list.hidden ? selected : -1);
  });
  const value = element('span');
  const list = element('div');
  let selected = 0;
  let active = -1;
  list.id = 'ovn-languages-' + ++nextId;
  list.setAttribute('role', 'listbox');
  list.hidden = true;
  trigger.setAttribute('role', 'combobox');
  trigger.setAttribute('aria-controls', list.id);
  trigger.setAttribute('aria-expanded', 'false');
  trigger.append(value);
  wrapper.append(trigger, list);
  wrapper.onclick = (event) => event.stopPropagation();

  function highlight(index) {
    if (list.children[active]) delete list.children[active].dataset.active;
    const option = list.children[index];
    active = option ? index : -1;
    list.hidden = !option;
    trigger.setAttribute('aria-expanded', String(!list.hidden));
    if (option) {
      option.dataset.active = 'true';
      trigger.setAttribute('aria-activedescendant', option.id);
      option.scrollIntoView({ block: 'nearest' });
    } else {
      trigger.removeAttribute('aria-activedescendant');
    }
  }

  function choose(option) {
    if (trigger.disabled || list.hidden || !option) return;
    highlight(-1);
    if (option.lang !== value.lang) actions.setLanguage(option.lang);
  }

  // Keep keyboard focus on the trigger during pointer selection.
  list.onmousedown = (event) => event.preventDefault();
  list.onclick = (event) => choose(event.target.closest('[role="option"]'));
  trigger.onblur = () => highlight(-1);
  trigger.onkeydown = (event) => {
    const last = list.childElementCount - 1;
    switch (event.key) {
      case 'ArrowDown':
        highlight(list.hidden ? selected : Math.min(active + 1, last));
        break;
      case 'ArrowUp':
        highlight(list.hidden ? selected : Math.max(active - 1, 0));
        break;
      case 'Home':
        highlight(0);
        break;
      case 'End':
        highlight(last);
        break;
      case 'Escape':
        if (list.hidden) return;
        highlight(-1);
        break;
      case 'Enter':
      case ' ':
        if (list.hidden) return;
        choose(list.children[active]);
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
  };

  function update(model) {
    const { language, languages = [], disabled, label = labelsFor(model).language } = model;
    trigger.setAttribute('aria-label', label);
    list.setAttribute('aria-label', label);
    trigger.disabled = Boolean(disabled) || !languages.length;
    selected = Math.max(
      0,
      languages.findIndex(({ code }) => code === language),
    );
    const current = languages[selected];
    const changed =
      list.childElementCount !== languages.length ||
      languages.some(
        ({ code, label }, i) =>
          list.children[i].lang !== code || list.children[i].textContent !== label,
      );
    if (changed || trigger.disabled || current?.code !== value.lang) highlight(-1);
    value.lang = current?.code ?? '';
    value.textContent = current?.label ?? label;
    if (changed) {
      list.replaceChildren(
        ...languages.map(({ code, label }, index) => {
          const option = element('div', '', label);
          option.setAttribute('role', 'option');
          option.id = list.id + '-' + index;
          option.lang = code;
          return option;
        }),
      );
    }
    Array.from(list.children).forEach((option, index) => {
      option.setAttribute('aria-selected', String(index === selected));
    });
  }

  return component(root, wrapper, update, () => {
    trigger.onkeydown = trigger.onblur = null;
    list.onclick = list.onmousedown = null;
  });
}
