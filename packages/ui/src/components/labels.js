const chinese = {
  controls: '操作菜单', previousLine: '上一句', nextLine: '下一句',
  language: '语言', start: '开始游戏', resume: '继续游戏', save: '保存', load: '读取',
  options: '设置', backlog: '回看', flowchart: '流程图', extra: '鉴赏', close: '关闭',
  auto: '自动', fast: '快进', quickSave: '快存', quickLoad: '快读',
  confirm: '确认', cancel: '取消', previous: '上一页', next: '下一页', empty: '空档位',
  read: '已读', choose: '选择', invalid: '输入不符合要求', stop: '停止预览', locked: '未解锁',
};

const english = {
  controls: 'Controls', previousLine: 'Previous line', nextLine: 'Next line',
  language: 'Language', start: 'Start', resume: 'Continue', save: 'Save', load: 'Load',
  options: 'Settings', backlog: 'History', flowchart: 'Flowchart', extra: 'Gallery', close: 'Close',
  auto: 'Auto', fast: 'Skip', quickSave: 'Quick save', quickLoad: 'Quick load',
  confirm: 'Confirm', cancel: 'Cancel', previous: 'Previous', next: 'Next', empty: 'Empty',
  read: 'Read', choose: 'Choose', invalid: 'Invalid input', stop: 'Stop preview', locked: 'Locked',
};

export function labelsFor({ language, labels }) {
  const base = /^en(-|$)/i.test(language) ? english : chinese;
  return labels ? { ...base, ...labels } : base;
}
