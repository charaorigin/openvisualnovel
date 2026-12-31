export function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

export function button(text, click) {
  const node = element('button', '', text);
  node.type = 'button';
  node.onclick = (event) => {
    event?.stopPropagation();
    click?.();
  };
  return node;
}

// A component owns only its subtree. Detached buttons cannot dispatch actions.
export function component(root, node, update, cleanup) {
  node.dataset.openvn = '';
  root.append(node);
  let destroyed = false;
  return {
    update(model) {
      if (!destroyed) update(model);
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cleanup?.();
      for (const button of node.querySelectorAll('button')) button.onclick = null;
      node.onclick = null;
      node.remove();
    },
  };
}

export function modal(root, close) {
  const dialog = element('dialog', 'ovn-dialog');
  dialog.onclick = (event) => event.stopPropagation();
  dialog.oncancel = (event) => {
    event.preventDefault();
    close?.();
  };
  root.append(dialog);
  return {
    dialog,
    open() {
      if (dialog.isConnected && !dialog.open) dialog.showModal();
    },
    destroy() {
      dialog.oncancel = null;
      dialog.onclick = null;
      dialog.close();
      dialog.remove();
    },
  };
}
