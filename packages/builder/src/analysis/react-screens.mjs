// 独立安装的 Builder 也能在编译 React 之前检查作品。集成测试核对实际预设。
export const defaultScreens = {
  title: 'default',
  textbox: 'default',
  choose: 'default',
  save: 'grid-2x5',
  load: 'grid-2x5',
  options: 'tabbed-classic',
  flowchart: 'default',
  menuPanel: 'default',
  backlog: 'default',
  extra: 'gallery-classic',
  bottomControlPanel: 'default',
  globalDialog: 'default',
};

export const optionalScreens = {
  title: ['classic', 'editorial-right'],
  textbox: ['bare', 'black', 'classic'],
  choose: ['sleek-dark'],
  save: ['list-vertical', 'split-preview'],
  load: ['list-vertical', 'split-preview'],
  options: ['single-scroll'],
  extra: ['split-tabs'],
};

export function isBuiltinScreen(slot, id) {
  if (!Object.hasOwn(defaultScreens, slot)) {
    return false;
  }
  return defaultScreens[slot] === id || Boolean(optionalScreens[slot]?.includes(id));
}
