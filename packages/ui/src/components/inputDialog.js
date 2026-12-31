import { element, modal } from './dom.js';

import { labelsFor } from './labels.js';

export function createInputDialog(root, actions) {
  const popup = modal(root);
  popup.dialog.dataset.openvn = '';
  let current;
  let listeners;
  let destroyed = false;
  let composing = false;
  let submitted = false;

  function update(request) {
    if (destroyed || current?.requestId === request.requestId) return;
    listeners?.abort();
    listeners = new AbortController();
    const { signal } = listeners;
    current = request;
    composing = false;
    submitted = false;
    const form = element('form');
    popup.dialog.setAttribute('aria-label', request.title);
    const label = element('label', '', request.title);
    const input = element('input');
    input.autofocus = true;
    input.value = request.defaultValue ?? '';
    const error = element('p');
    error.role = 'alert';
    const submit = element('button', '', request.buttonText);
    submit.type = 'submit';
    label.append(input);
    form.append(label, error, submit);
    popup.dialog.replaceChildren(form);

    input.addEventListener(
      'compositionstart',
      () => {
        composing = true;
      },
      { signal },
    );
    input.addEventListener(
      'compositionend',
      () => {
        composing = false;
      },
      { signal },
    );
    input.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Enter' && (composing || event.isComposing || event.keyCode === 229)) {
          event.preventDefault();
        }
      },
      { signal },
    );
    form.addEventListener(
      'submit',
      (event) => {
        event.preventDefault();
        if (composing || submitted || current !== request) return;
        submitted = true;
        if (actions.submitInput(request.requestId, input.value) === false && current === request) {
          submitted = false;
          input.setAttribute('aria-invalid', 'true');
          error.textContent = request.ruleText || labelsFor(request).invalid;
          input.focus();
        }
      },
      { signal },
    );
    popup.open();
    input.focus();
  }

  return {
    update,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      current = undefined;
      listeners?.abort();
      popup.destroy();
    },
  };
}
