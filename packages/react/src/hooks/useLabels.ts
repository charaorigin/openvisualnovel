import { useContext } from 'react';
import { GameContext } from '../provider/context.js';

const labels = {
  language: ['语言', 'Language'],
  start: ['开始游戏', 'Start'],
  resume: ['继续游戏', 'Continue'],
  save: ['保存', 'Save'],
  load: ['读取', 'Load'],
  options: ['设置', 'Settings'],
  backlog: ['回看', 'History'],
  extra: ['鉴赏', 'Gallery'],
  flowchart: ['流程图', 'Flowchart'],
  auto: ['自动', 'Auto'],
  controls: ['操作菜单', 'Controls'],
  previousLine: ['上一句', 'Previous line'],
  nextLine: ['下一句', 'Next line'],
  fast: ['快进', 'Skip'],
  quickSave: ['快存', 'Quick save'],
  quickLoad: ['快读', 'Quick load'],
  close: ['关闭', 'Close'],
  confirm: ['确认', 'Confirm'],
  cancel: ['取消', 'Cancel'],
  retry: ['重试', 'Retry'],
  empty: ['空档位', 'Empty'],
  previous: ['上一页', 'Previous'],
  next: ['下一页', 'Next'],
  locked: ['未解锁', 'Locked'],
  stop: ['停止预览', 'Stop preview'],
  read: ['已读', 'Read'],
  idle: ['准备中', 'Preparing'],
  manifest: ['读取清单', 'Reading manifest'],
  cache: ['检查缓存', 'Checking cache'],
  download: ['下载资源', 'Downloading'],
  verify: ['校验资源', 'Verifying'],
  unpack: ['解压资源', 'Unpacking'],
  mount: ['挂载资源', 'Mounting'],
  initialize: ['初始化', 'Initializing'],
  error: ['加载失败', 'Loading failed'],
  cancelled: ['已取消', 'Cancelled'],
  ready: ['就绪', 'Ready'],
  volume: ['音量', 'Volume'],
  fontSize: ['文字大小', 'Text size'],
  invalid: ['输入不符合要求', 'Invalid input'],
};

export function useLabels() {
  const game = useContext(GameContext);
  const language = game?.options.language ?? 'zh-CN';
  const translate = game?.options.translate;
  return (key: keyof typeof labels) => {
    if (translate) {
      return translate(key, language);
    }
    if (language.startsWith('en')) {
      return labels[key][1];
    }
    return labels[key][0];
  };
}
