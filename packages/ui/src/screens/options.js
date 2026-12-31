import { component, element } from '../components/dom.js';

export function createOptions(root, actions) {
  const list = element('section', 'ovn-settings');
  const inputs = new Map();
  function remove(key) {
    const input = inputs.get(key);
    input.onchange = null;
    input.parentNode.remove();
    inputs.delete(key);
  }

  function update({ settings, values, busy }) {
    const keys = new Set(settings.map((setting) => setting.key));
    for (const key of inputs.keys()) {
      if (!keys.has(key)) remove(key);
    }
    for (const { key, label, min, max, step = 1, initial } of settings) {
      if (!inputs.has(key)) {
        const field = element('label');
        const input = element('input');
        input.type = 'range';
        input.onchange = () => actions.change(key, input.valueAsNumber);
        field.append(element('span'), input);
        list.append(field);
        inputs.set(key, input);
      }
      const input = inputs.get(key);
      input.previousSibling.textContent = label;
      Object.assign(input, { min, max, step, value: values[key] ?? initial, disabled: busy });
    }
  }

  return component(root, list, update, () => {
    for (const key of inputs.keys()) remove(key);
  });
}
