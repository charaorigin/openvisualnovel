import { element, button, component } from '../components/dom.js';

import { labelsFor } from '../components/labels.js';

// Only these inline forms are interpreted. All other markup stays literal.
function writeText(node, text) {
  const tags = /<br\s*\/?>|<em>([^<>]*)<\/em>|<ruby>([^<>]*)<rt>([^<>]*)<\/rt><\/ruby>/gu;
  let start = 0;
  node.replaceChildren();
  for (const match of text.matchAll(tags)) {
    node.append(text.slice(start, match.index));
    const [, emphasis, base, reading] = match;
    if (base !== undefined) {
      const ruby = element('ruby', '', base);
      ruby.append(element('rt', '', reading));
      node.append(ruby);
    } else {
      node.append(emphasis === undefined ? element('br') : element('em', '', emphasis));
    }
    start = match.index + match[0].length;
  }
  node.append(text.slice(start));
}

export function createTextbox(root, actions) {
  const box = button('', () => actions.advance());
  box.className = 'ovn-textbox';
  if (!root.dataset?.variant || root.dataset.variant === 'default') box.classList.add('ovn-default');
  const speaker = element('strong');
  const read = element('small');
  const line = element('span');
  box.append(speaker, read, line);
  let previous;
  let timer;

  function reveal(segments, delay) {
    const tail = element('span');
    writeText(line, segments.slice(0, -1).join(''));
    writeText(tail, segments.at(-1) ?? '');
    line.append(tail);
    if (!delay) return;
    const walker = document.createTreeWalker(tail, NodeFilter.SHOW_TEXT);
    const parts = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      parts.push({ node, chars: Array.from(node.data) });
      node.data = '';
    }
    let index = 0;
    function tick() {
      while (parts.length && index >= parts[0].chars.length) {
        parts.shift();
        index = 0;
      }
      if (!parts.length) return;
      const { node, chars } = parts[0];
      node.appendData(chars[index++]);
      timer = setTimeout(tick, delay);
    }
    timer = setTimeout(tick, delay);
  }

  function update(model) {
    const { segments, dialogId, speaker: name, blocked, performing, textDelay } = model;
    speaker.textContent = name ?? '';
    speaker.hidden = !name;
    read.textContent = labelsFor(model).read;
    read.hidden = !model.isRead;
    box.disabled = Boolean(blocked);
    box.hidden = !segments.some(Boolean) && !name;
    const delay = performing && textDelay > 0 ? textDelay : 0;
    const sameLine =
      previous?.dialogId === dialogId &&
      previous?.segments.length === segments.length &&
      segments.every((text, index) => text === previous.segments[index]);
    if (sameLine && previous.delay === delay) return;
    previous = { dialogId, segments, delay };
    clearTimeout(timer);
    reveal(segments, delay);
  }

  return component(root, box, update, () => clearTimeout(timer));
}
