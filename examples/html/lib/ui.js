// packages/ui/src/components/dom.js
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}
function button(text, click) {
  const node = element("button", "", text);
  node.type = "button";
  node.onclick = (event) => {
    event?.stopPropagation();
    click?.();
  };
  return node;
}
function component(root, node, update, cleanup) {
  node.dataset.openvn = "";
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
      for (const button2 of node.querySelectorAll("button")) button2.onclick = null;
      node.onclick = null;
      node.remove();
    }
  };
}
function modal(root, close) {
  const dialog = element("dialog", "ovn-dialog");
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
    }
  };
}

// packages/ui/src/components/labels.js
var chinese = {
  controls: "\u64CD\u4F5C\u83DC\u5355",
  previousLine: "\u4E0A\u4E00\u53E5",
  nextLine: "\u4E0B\u4E00\u53E5",
  language: "\u8BED\u8A00",
  start: "\u5F00\u59CB\u6E38\u620F",
  resume: "\u7EE7\u7EED\u6E38\u620F",
  save: "\u4FDD\u5B58",
  load: "\u8BFB\u53D6",
  options: "\u8BBE\u7F6E",
  backlog: "\u56DE\u770B",
  flowchart: "\u6D41\u7A0B\u56FE",
  extra: "\u9274\u8D4F",
  close: "\u5173\u95ED",
  auto: "\u81EA\u52A8",
  fast: "\u5FEB\u8FDB",
  quickSave: "\u5FEB\u5B58",
  quickLoad: "\u5FEB\u8BFB",
  confirm: "\u786E\u8BA4",
  cancel: "\u53D6\u6D88",
  previous: "\u4E0A\u4E00\u9875",
  next: "\u4E0B\u4E00\u9875",
  empty: "\u7A7A\u6863\u4F4D",
  read: "\u5DF2\u8BFB",
  choose: "\u9009\u62E9",
  invalid: "\u8F93\u5165\u4E0D\u7B26\u5408\u8981\u6C42",
  stop: "\u505C\u6B62\u9884\u89C8",
  locked: "\u672A\u89E3\u9501"
};
var english = {
  controls: "Controls",
  previousLine: "Previous line",
  nextLine: "Next line",
  language: "Language",
  start: "Start",
  resume: "Continue",
  save: "Save",
  load: "Load",
  options: "Settings",
  backlog: "History",
  flowchart: "Flowchart",
  extra: "Gallery",
  close: "Close",
  auto: "Auto",
  fast: "Skip",
  quickSave: "Quick save",
  quickLoad: "Quick load",
  confirm: "Confirm",
  cancel: "Cancel",
  previous: "Previous",
  next: "Next",
  empty: "Empty",
  read: "Read",
  choose: "Choose",
  invalid: "Invalid input",
  stop: "Stop preview",
  locked: "Locked"
};
function labelsFor({ language, labels }) {
  const base = /^en(-|$)/i.test(language) ? english : chinese;
  return labels ? { ...base, ...labels } : base;
}

// packages/ui/src/components/languageSelector.js
var nextId = 0;
function createLanguageSelector(root, actions) {
  const wrapper = element("div", "ovn-language");
  const trigger = button("", () => {
    trigger.focus({ preventScroll: true });
    highlight(list.hidden ? selected : -1);
  });
  const value = element("span");
  const list = element("div");
  let selected = 0;
  let active = -1;
  list.id = "ovn-languages-" + ++nextId;
  list.setAttribute("role", "listbox");
  list.hidden = true;
  trigger.setAttribute("role", "combobox");
  trigger.setAttribute("aria-controls", list.id);
  trigger.setAttribute("aria-expanded", "false");
  trigger.append(value);
  wrapper.append(trigger, list);
  wrapper.onclick = (event) => event.stopPropagation();
  function highlight(index) {
    if (list.children[active]) delete list.children[active].dataset.active;
    const option = list.children[index];
    active = option ? index : -1;
    list.hidden = !option;
    trigger.setAttribute("aria-expanded", String(!list.hidden));
    if (option) {
      option.dataset.active = "true";
      trigger.setAttribute("aria-activedescendant", option.id);
      option.scrollIntoView({ block: "nearest" });
    } else {
      trigger.removeAttribute("aria-activedescendant");
    }
  }
  function choose(option) {
    if (trigger.disabled || list.hidden || !option) return;
    highlight(-1);
    if (option.lang !== value.lang) actions.setLanguage(option.lang);
  }
  list.onmousedown = (event) => event.preventDefault();
  list.onclick = (event) => choose(event.target.closest('[role="option"]'));
  trigger.onblur = () => highlight(-1);
  trigger.onkeydown = (event) => {
    const last = list.childElementCount - 1;
    switch (event.key) {
      case "ArrowDown":
        highlight(list.hidden ? selected : Math.min(active + 1, last));
        break;
      case "ArrowUp":
        highlight(list.hidden ? selected : Math.max(active - 1, 0));
        break;
      case "Home":
        highlight(0);
        break;
      case "End":
        highlight(last);
        break;
      case "Escape":
        if (list.hidden) return;
        highlight(-1);
        break;
      case "Enter":
      case " ":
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
    trigger.setAttribute("aria-label", label);
    list.setAttribute("aria-label", label);
    trigger.disabled = Boolean(disabled) || !languages.length;
    selected = Math.max(
      0,
      languages.findIndex(({ code }) => code === language)
    );
    const current = languages[selected];
    const changed = list.childElementCount !== languages.length || languages.some(
      ({ code, label: label2 }, i) => list.children[i].lang !== code || list.children[i].textContent !== label2
    );
    if (changed || trigger.disabled || current?.code !== value.lang) highlight(-1);
    value.lang = current?.code ?? "";
    value.textContent = current?.label ?? label;
    if (changed) {
      list.replaceChildren(
        ...languages.map(({ code, label: label2 }, index) => {
          const option = element("div", "", label2);
          option.setAttribute("role", "option");
          option.id = list.id + "-" + index;
          option.lang = code;
          return option;
        })
      );
    }
    Array.from(list.children).forEach((option, index) => {
      option.setAttribute("aria-selected", String(index === selected));
    });
  }
  return component(root, wrapper, update, () => {
    trigger.onkeydown = trigger.onblur = null;
    list.onclick = list.onmousedown = null;
  });
}

// packages/ui/src/components/loading.js
function createLoading(root, actions) {
  const box = element("section", "ovn-loading");
  const message = element("p");
  message.setAttribute("aria-live", "polite");
  const bar = element("progress");
  const retry = button("", () => actions.retry());
  const cancel = button("", () => actions.cancel());
  box.append(message, bar, retry, cancel);
  return component(root, box, (state) => {
    const failed = state.phase === "error" || state.phase === "cancelled";
    box.hidden = state.phase === "ready";
    message.textContent = state.message;
    message.role = state.phase === "error" ? "alert" : "status";
    bar.setAttribute("aria-label", state.message);
    bar.hidden = failed;
    if (state.total > 0) {
      bar.max = state.total;
      bar.value = Math.min(state.total, Math.max(0, state.completed ?? 0));
    } else {
      bar.removeAttribute("value");
    }
    retry.textContent = state.retryLabel;
    retry.hidden = !failed || !state.canRetry;
    cancel.textContent = state.cancelLabel;
    cancel.hidden = failed || !state.canCancel;
  });
}

// packages/ui/src/components/saveController.js
function createSaveController({ mode, pageSize = 10, list, select, render }) {
  let page = 1;
  let summaries = [];
  let generation = 0;
  let busy = false;
  let destroyed = false;
  function publish(error) {
    const first = (page - 1) * pageSize;
    const visible = summaries.filter(({ slot }) => slot >= first && slot < first + pageSize);
    render({ mode, pageSize, page, summaries: visible, busy, error });
  }
  async function refresh(slot) {
    const request = ++generation;
    busy = true;
    publish();
    try {
      if (slot !== void 0) await select(slot);
      if (request !== generation) return;
      const items = await list(page, pageSize);
      if (request !== generation) return;
      summaries = items;
    } catch (error) {
      if (request !== generation) return;
      busy = false;
      publish(String(error));
      return;
    }
    busy = false;
    publish();
  }
  function selectPage(next) {
    if (destroyed || !Number.isSafeInteger(next) || next < 1) return;
    page = next;
    return refresh();
  }
  function selectSlot(slot) {
    if (destroyed || busy || !Number.isSafeInteger(slot) || slot < 0) return;
    if (Math.floor(slot / pageSize) + 1 !== page) return;
    if (mode === "load" && !summaries.some((item) => item.slot === slot)) return;
    return refresh(slot);
  }
  return {
    selectPage,
    selectSlot,
    destroy() {
      destroyed = true;
      generation++;
    }
  };
}

// packages/ui/src/screens/choose.js
function createChoices(root, actions) {
  const list = element("div", "ovn-choices");
  list.role = "group";
  const buttons = /* @__PURE__ */ new Map();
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
    list.setAttribute("aria-label", label || labelsFor(model).choose);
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
        const next = items.slice(start).concat(items.slice(0, start)).find((item) => !item.disabled);
        next?.focus();
      }
    }
  }
  return component(root, list, update, reset);
}

// packages/ui/src/screens/textbox.js
function writeText(node, text) {
  const tags = /<br\s*\/?>|<em>([^<>]*)<\/em>|<ruby>([^<>]*)<rt>([^<>]*)<\/rt><\/ruby>/gu;
  let start = 0;
  node.replaceChildren();
  for (const match of text.matchAll(tags)) {
    node.append(text.slice(start, match.index));
    const [, emphasis, base, reading] = match;
    if (base !== void 0) {
      const ruby = element("ruby", "", base);
      ruby.append(element("rt", "", reading));
      node.append(ruby);
    } else {
      node.append(emphasis === void 0 ? element("br") : element("em", "", emphasis));
    }
    start = match.index + match[0].length;
  }
  node.append(text.slice(start));
}
function createTextbox(root, actions) {
  const box = button("", () => actions.advance());
  box.className = "ovn-textbox";
  if (!root.dataset?.variant || root.dataset.variant === "default") box.classList.add("ovn-default");
  const speaker = element("strong");
  const read = element("small");
  const line = element("span");
  box.append(speaker, read, line);
  let previous;
  let timer;
  function reveal(segments, delay) {
    const tail = element("span");
    writeText(line, segments.slice(0, -1).join(""));
    writeText(tail, segments.at(-1) ?? "");
    line.append(tail);
    if (!delay) return;
    const walker = document.createTreeWalker(tail, NodeFilter.SHOW_TEXT);
    const parts = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      parts.push({ node, chars: Array.from(node.data) });
      node.data = "";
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
    speaker.textContent = name ?? "";
    speaker.hidden = !name;
    read.textContent = labelsFor(model).read;
    read.hidden = !model.isRead;
    box.disabled = Boolean(blocked);
    box.hidden = !segments.some(Boolean) && !name;
    const delay = performing && textDelay > 0 ? textDelay : 0;
    const sameLine = previous?.dialogId === dialogId && previous?.segments.length === segments.length && segments.every((text, index) => text === previous.segments[index]);
    if (sameLine && previous.delay === delay) return;
    previous = { dialogId, segments, delay };
    clearTimeout(timer);
    reveal(segments, delay);
  }
  return component(root, box, update, () => clearTimeout(timer));
}

// packages/ui/src/screens/navigation.js
function panelLinks(nav, actions) {
  const links = /* @__PURE__ */ new Map();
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
      if (active) links.get(key).setAttribute("aria-pressed", String(active === key));
    }
  };
}
function createTitle(root, actions) {
  const title = element("section", "ovn-title");
  const heading = element("h1");
  const nav = element("nav");
  const start = button("", actions.start);
  const resume = button("", actions.resume);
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
function createBottomControlPanel(root, actions) {
  const nav = element("nav", "ovn-controls");
  const tools = element("div", "ovn-tools");
  const menu = element("div", "ovn-actions");
  const toggle = button("", () => expand(menu.hidden));
  const settings = button("", () => actions.open("options"));
  const auto = button("", () => actions.setAuto(auto.getAttribute("aria-pressed") !== "true"));
  const fast = button("", () => actions.setFast(fast.getAttribute("aria-pressed") !== "true"));
  const quickSave = button("", actions.quickSave);
  const quickLoad = button("", actions.quickLoad);
  const steps = element("div", "ovn-steps");
  const previous = button("", actions.previous);
  const next = button("", actions.advance);
  toggle.className = "ovn-toggle";
  settings.className = "ovn-settings-link";
  auto.className = "ovn-auto";
  fast.className = "ovn-fast";
  previous.className = "ovn-prev";
  next.className = "ovn-next";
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
    toggle.setAttribute("aria-expanded", String(open));
    if (open) {
      document.addEventListener("pointerdown", outside, true);
      document.addEventListener("focusin", outside);
    } else {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside);
    }
  }
  function close() {
    expand(false);
    toggle.focus();
  }
  expand(false);
  tools.onkeydown = (event) => {
    if (event.key === "Escape" && !menu.hidden) {
      event.stopPropagation();
      close();
    }
  };
  function select(event) {
    if (!menu.hidden && event.target instanceof HTMLButtonElement && event.target !== toggle)
      close();
  }
  tools.addEventListener("click", select, true);
  function update(model) {
    const labels = labelsFor(model);
    for (const [node, text] of [
      [toggle, labels.controls],
      [settings, labels.options],
      [previous, labels.previousLine],
      [next, labels.nextLine]
    ]) {
      node.title = text;
      node.setAttribute("aria-label", text);
    }
    settings.hidden = !model.panels.includes("options");
    previous.disabled = !actions.previous || !model.canPrevious;
    next.disabled = !actions.advance || model.canAdvance === false;
    auto.textContent = labels.auto;
    fast.textContent = labels.fast;
    quickSave.textContent = labels.quickSave;
    quickLoad.textContent = labels.quickLoad;
    auto.setAttribute("aria-pressed", String(model.auto));
    fast.setAttribute("aria-pressed", String(model.fast));
    links(
      model.panels.filter((panel) => panel !== "options"),
      labels
    );
  }
  return component(root, nav, update, () => {
    expand(false);
    tools.onkeydown = null;
    tools.removeEventListener("click", select, true);
  });
}
function createGlobalDialog(root, actions) {
  const popup = modal(root, actions.cancel);
  const title = element("h2");
  const confirm = button("", actions.confirm);
  const cancel = button("", actions.cancel);
  popup.dialog.append(title, confirm, cancel);
  return component(
    root,
    popup.dialog,
    (model) => {
      popup.dialog.setAttribute("aria-label", model.title);
      title.textContent = model.title;
      const labels = labelsFor(model);
      confirm.textContent = model.confirmText || labels.confirm;
      cancel.textContent = model.cancelText || labels.cancel;
      popup.open();
      if (!popup.dialog.isConnected) queueMicrotask(popup.open);
    },
    popup.destroy
  );
}

// packages/ui/src/screens/saveSlots.js
function createSaveSlots(root, actions) {
  const section = element("section");
  const grid = element("div", "ovn-slots");
  const error = element("p");
  error.role = "alert";
  const pages = element("nav", "ovn-tabs");
  const number = element("span");
  let page = 1;
  const rendered = /* @__PURE__ */ new WeakMap();
  const previous = button("", () => actions.selectPage(page - 1));
  const next = button("", () => actions.selectPage(page + 1));
  pages.append(previous, number, next);
  section.append(grid, error, pages);
  function update(model) {
    const { mode, busy, summaries, pageSize } = model;
    const labels = labelsFor(model);
    let locale;
    try {
      [locale] = Intl.getCanonicalLocales(model.language);
    } catch {
    }
    previous.textContent = labels.previous;
    next.textContent = labels.next;
    page = model.page;
    previous.disabled = page <= 1;
    number.textContent = String(page);
    section.setAttribute("aria-busy", String(busy));
    error.textContent = model.error ?? "";
    const first = (page - 1) * pageSize;
    if (grid.childElementCount !== pageSize || grid.dataset.page !== String(page)) {
      for (const node of grid.children) node.onclick = null;
      grid.replaceChildren();
      grid.dataset.page = page;
      for (let index = 0; index < pageSize; index++) {
        const slot = first + index;
        grid.append(button("", () => actions.selectSlot(slot)));
      }
    }
    const bySlot = new Map(summaries.map((item) => [item.slot, item]));
    Array.from(grid.children).forEach((node, index) => {
      const slot = first + index;
      const item = bySlot.get(slot);
      node.disabled = busy || mode === "load" && !item;
      const cached = rendered.get(node);
      if (cached && cached.item === item && cached.language === model.language && cached.empty === labels.empty)
        return;
      rendered.set(node, { item, language: model.language, empty: labels.empty });
      const label = String(slot + 1).padStart(2, "0");
      node.replaceChildren(
        element("strong", "", label),
        element("span", "", item?.text || labels.empty)
      );
      if (item?.previewImage) {
        const image = element("img");
        image.src = item.previewImage;
        image.alt = "";
        node.append(image);
      }
      if (item)
        node.append(element("time", "", new Date(item.saveTime).toLocaleString(locale)));
    });
  }
  return component(root, section, update);
}

// packages/ui/src/screens/options.js
function createOptions(root, actions) {
  const list = element("section", "ovn-settings");
  const inputs = /* @__PURE__ */ new Map();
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
        const field = element("label");
        const input2 = element("input");
        input2.type = "range";
        input2.onchange = () => actions.change(key, input2.valueAsNumber);
        field.append(element("span"), input2);
        list.append(field);
        inputs.set(key, input2);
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

// packages/ui/src/screens/collections.js
function collection(root, render, stop) {
  const list = element("section", "ovn-collection");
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
    stop
  );
}
function createBacklog(root, actions) {
  return collection(
    root,
    ({ speaker, text }, index) => button([speaker, text].filter(Boolean).join(" \xB7 "), () => actions.rewind(index))
  );
}
function createFlowchart(root, actions) {
  return collection(root, ({ label, unlocked, chart, node }) => {
    const jump = button(label, () => actions.jump(chart, node));
    jump.disabled = !unlocked;
    return jump;
  });
}
function createExtra(root, actions) {
  let release;
  function stop() {
    release?.();
    release = void 0;
  }
  return collection(
    root,
    (item, index, labels) => {
      const preview = button(item.locked ? labels.locked : item.name, () => {
        stop();
        const cleanup = actions.preview(item);
        release = typeof cleanup === "function" ? cleanup : actions.stop;
      });
      preview.disabled = Boolean(item.locked);
      return preview;
    },
    stop
  );
}

// packages/ui/src/stage/images.js
function transform(value) {
  if (typeof value === "object") return value ?? {};
  try {
    return JSON.parse(value) ?? {};
  } catch {
    return {};
  }
}
function position(layer, args, override) {
  const initial = transform(args.transform);
  const final = transform(override);
  const x = final.position?.x ?? initial.position?.x;
  const y = final.position?.y ?? initial.position?.y;
  const anchor = args.left ? 25 : args.right ? 75 : 50;
  layer.toggleAttribute("data-side", anchor !== 50);
  layer.style.left = (Number.isFinite(x) ? 100 * x / 1920 : anchor) + "%";
  layer.style.top = (Number.isFinite(y) ? 100 * y / 1080 : 50) + "%";
  const scale = final.scale ?? initial.scale ?? {};
  const rotation = Number(final.rotation ?? initial.rotation ?? 0);
  layer.style.transform = "translate(-50%, -50%) rotate(" + rotation + "rad) scale(" + Number(scale.x ?? 1) + ", " + Number(scale.y ?? 1) + ")";
  layer.style.opacity = String(final.alpha ?? initial.alpha ?? 1);
}
function imageId(folder, file) {
  const name = file.replace(/^(?:\.\/)?game\//, "");
  return name.startsWith(folder + "/") ? name : folder + "/" + name;
}
function createLayer(root, key) {
  const node = document.createElement("div");
  node.dataset.layer = key;
  node.className = key === "background" ? "ovn-background" : "ovn-figure";
  root.append(node);
  let current;
  let pending;
  function cancelPending() {
    pending?.lease.release();
    pending = void 0;
  }
  async function decode(item) {
    try {
      item.image.src = item.lease.url;
      await item.image.decode();
    } catch (error) {
      if (pending !== item) return;
      cancelPending();
      throw error;
    }
    if (pending !== item) return;
    pending = void 0;
    node.replaceChildren(item.image);
    current?.lease.release();
    current = item;
  }
  function show(catalog, id, args = {}, override) {
    position(node, args, override);
    if (pending?.id === id) return pending.ready;
    cancelPending();
    if (current?.id === id) return;
    const image = new Image();
    image.alt = "";
    const item = { id, image, lease: catalog.acquireUrl(id) };
    pending = item;
    item.ready = decode(item);
    return item.ready;
  }
  function destroy() {
    cancelPending();
    current?.lease.release();
    current = void 0;
    node.remove();
  }
  return { node, show, destroy };
}

// packages/ui/src/stage/animation.js
function animateLayer(node, frames, duration, complete, cleanup) {
  const animation = node.animate(frames, { duration, easing: "ease-out" });
  let settled = false;
  function settle(notify) {
    if (settled) return;
    settled = true;
    animation.onfinish = null;
    animation.oncancel = null;
    animation.cancel();
    cleanup();
    if (notify) complete();
  }
  const finish = () => settle(true);
  const cancel = () => settle(false);
  animation.onfinish = finish;
  animation.oncancel = cancel;
  return { finish, cancel };
}

// packages/ui/src/stage/createDomStage.js
function targetKey({ command, args }) {
  const target = args.target ?? args.id ?? args.figureId ?? (args.left ? "left" : args.right ? "right" : "center");
  return command === "changeBg" || target === "bg" ? "background" : "figure:" + target;
}
function createDomStage(resources) {
  const layers = /* @__PURE__ */ new Map();
  const animations = /* @__PURE__ */ new Map();
  const leaving = /* @__PURE__ */ new Set();
  let scene;
  let intro;
  let disposed = false;
  function remove(key) {
    leaving.delete(key);
    layers.get(key)?.destroy();
    layers.delete(key);
  }
  function show(key, catalog, id, args, transform2) {
    if (!layers.has(key)) layers.set(key, createLayer(scene, key));
    leaving.delete(key);
    return layers.get(key).show(catalog, id, args, transform2);
  }
  function commit(stage, restoring = false) {
    if (restoring) {
      for (const animation of animations.values()) animation.cancel();
    }
    intro.textContent = "";
    const active = /* @__PURE__ */ new Set();
    async function display(key, folder, file, args, transform2) {
      if (!file || file === "none") return;
      active.add(key);
      await show(key, resources(), imageId(folder, file), args, transform2);
    }
    const { layers: intents = {} } = stage;
    void display(
      "background",
      "background",
      stage.bgName,
      {},
      intents["setTransform:bg"]?.content
    ).catch(console.error);
    for (const [key, intent] of Object.entries(intents)) {
      if (!key.startsWith("figure:")) continue;
      const transform2 = intents["setTransform:" + key.slice(7)]?.content;
      void display(key, "figure", intent.content, intent.args, transform2).catch(console.error);
    }
    for (const key of layers.keys()) {
      if (active.has(key)) continue;
      animations.get(key)?.cancel();
      if (restoring) remove(key);
      else leaving.add(key);
    }
    queueMicrotask(() => {
      for (const key of leaving) {
        if (!animations.has(key)) remove(key);
      }
    });
  }
  function start(intent, complete) {
    const { command, content, args } = intent;
    if (command === "intro") intro.textContent = content.split("|").join("\n");
    const duration = Number(args.duration);
    if (!["changeBg", "changeFigure", "changeFigureDiff"].includes(command) || !Number.isFinite(duration) || duration <= 0)
      return;
    const key = targetKey(intent);
    animations.get(key)?.cancel();
    const layer = layers.get(key);
    if (!layer) return;
    const opacity = Number(layer.node.style.opacity);
    const frames = { opacity: leaving.has(key) ? [opacity, 0] : [0, opacity] };
    const transition = animateLayer(layer.node, frames, duration, complete, () => {
      animations.delete(key);
      if (leaving.has(key)) remove(key);
    });
    animations.set(key, transition);
    return transition.cancel;
  }
  function detach() {
    for (const animation of animations.values()) animation.cancel();
    for (const key of layers.keys()) remove(key);
    scene?.remove();
    scene = void 0;
    intro = void 0;
  }
  function mount(root) {
    if (disposed || scene) throw Error("DOM stage unavailable");
    scene = document.createElement("div");
    scene.dataset.openvn = "";
    scene.className = "ovn-dom-stage";
    intro = document.createElement("div");
    intro.className = "ovn-dom-intro";
    scene.append(intro);
    root.append(scene);
    const mounted = scene;
    return () => {
      if (scene === mounted) detach();
    };
  }
  async function thumbnail() {
    if (!scene?.clientWidth || !scene.clientHeight) return "";
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 180;
    const ctx = canvas.getContext("2d");
    const bounds = scene.getBoundingClientRect();
    const scale = Math.min(canvas.width / bounds.width, canvas.height / bounds.height);
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(scale, scale);
    ctx.translate(-bounds.width / 2, -bounds.height / 2);
    ctx.rect(0, 0, bounds.width, bounds.height);
    ctx.clip();
    for (const [key, { node }] of layers) {
      const image = node.firstChild;
      if (!image) continue;
      const rect = image.getBoundingClientRect();
      const background = key === "background";
      const fit = background ? Math.max : Math.min;
      const ratio = fit(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
      const width = image.naturalWidth * ratio;
      const height = image.naturalHeight * ratio;
      ctx.drawImage(
        image,
        rect.left - bounds.left + (rect.width - width) / 2,
        rect.top - bounds.top + (rect.height - height) * (background ? 0.5 : 0.75),
        width,
        height
      );
    }
    return canvas.toDataURL("image/jpeg", 0.75);
  }
  return {
    mount,
    thumbnail,
    driver: {
      commit,
      start,
      dispose() {
        disposed = true;
        detach();
      }
    },
    async showTitle(catalog, name) {
      if (name) await show("background", catalog, imageId("background", name));
    },
    clearTitle() {
      remove("background");
    },
    skip() {
      for (const animation of [...animations.values()]) animation.finish();
    }
  };
}
export {
  createBacklog,
  createBottomControlPanel,
  createChoices,
  createDomStage,
  createExtra,
  createFlowchart,
  createGlobalDialog,
  createLanguageSelector,
  createLoading,
  createOptions,
  createSaveController,
  createSaveSlots,
  createTextbox,
  createTitle
};
