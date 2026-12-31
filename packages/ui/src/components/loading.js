import { element, button, component } from './dom.js';

export function createLoading(root, actions) {
  const box = element('section', 'ovn-loading');
  const message = element('p');
  message.setAttribute('aria-live', 'polite');
  const bar = element('progress');
  const retry = button('', () => actions.retry());
  const cancel = button('', () => actions.cancel());
  box.append(message, bar, retry, cancel);

  return component(root, box, (state) => {
    const failed = state.phase === 'error' || state.phase === 'cancelled';
    box.hidden = state.phase === 'ready';
    message.textContent = state.message;
    message.role = state.phase === 'error' ? 'alert' : 'status';
    bar.setAttribute('aria-label', state.message);
    bar.hidden = failed;
    if (state.total > 0) {
      bar.max = state.total;
      bar.value = Math.min(state.total, Math.max(0, state.completed ?? 0));
    } else {
      bar.removeAttribute('value');
    }
    retry.textContent = state.retryLabel;
    retry.hidden = !failed || !state.canRetry;
    cancel.textContent = state.cancelLabel;
    cancel.hidden = failed || !state.canCancel;
  });
}
