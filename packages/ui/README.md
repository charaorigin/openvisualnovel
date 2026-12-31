# @charaorigin/openvn-ui

原生 ESM 组件和基础 DOM 舞台。运行时只使用浏览器 API。组件接收普通数据与回调，作品宿主管理会话、资源、存储和游戏进度。包内没有播放器入口。

## 在空白网页使用

可以通过静态服务器直接提供本包的 `src/` 目录。以下示例与 `src/` 同级。

```html
<link rel="stylesheet" href="./src/styles/base.css">
<main id="choices"></main>
<script type="module">
  import { createRegistry, defaultPreset, mountSlot } from './src/index.js';

  const registry = createRegistry(defaultPreset);
  const slot = mountSlot(document.querySelector('#choices'), registry, 'choose', {
    choose(requestId, optionId) {
      console.log(requestId, optionId);
      slot.update(null);
    },
  });
  await slot.update({
    requestId: 'path-1',
    label: '去哪儿？',
    options: [
      { id: 'hill', text: '去山坡', disabled: false },
      { id: 'river', text: '沿河走', disabled: true },
    ],
  });
</script>
```

在支持包名解析的工程中引入 `@charaorigin/openvn-ui` 和 `@charaorigin/openvn-ui/styles.css`。屏幕工厂和预设也可以单独从 `@charaorigin/openvn-ui/screens` 导入。每个作品容器可单独覆盖 `--ovn-font`、`--ovn-text-size`、`--ovn-ink`、`--ovn-edge`、`--ovn-accent`、`--ovn-contrast`、`--ovn-focus` 和 `--ovn-gap`。

## 语言选择

语言菜单支持触屏、方向键、Enter 确认和 Esc 收起。自动化测试可通过 `combobox` 打开菜单，再点击对应的 `option`。玻璃底色和前景文字分别可用 `--ovn-glass` 和 `--ovn-glass-ink` 调整。

`createLanguageSelector` 是独立组件。作品传入 `languages` 决定显示哪些语言、名称和顺序。每项包含 `code` 和 `label`。下例使用已启动会话的配置，也可以传入自定义列表和处理函数。

```js
import { createLanguageSelector } from '@charaorigin/openvn-ui'

const selector = createLanguageSelector(root, {
  async setLanguage(code) {
    try {
      await engine.setLanguage(code)
    } catch (error) {
      refresh()
      console.error(error)
    }
  },
})
function refresh() {
  const { language, busy } = engine.getSnapshot()
  selector.update({ languages: engine.languages, language, disabled: busy })
}
const unsubscribe = engine.subscribe(refresh)
refresh()
// 卸载时依次调用 unsubscribe() 和 selector.destroy()
```

标题、导航、对白框、选项、存档和弹窗的模型可传入 `language` 和 `labels`。默认提供中文和英文文案，其他语言可按 [文案键](src/components/labels.js) 自定义，例如 `{ language: 'fr', labels: { start: 'Commencer', load: 'Charger' } }`。选择器的 `label` 设置无障碍名称。鉴赏等列表可传入 `{ items, language, labels }` 或沿用数组。

## 组件与插槽

每个工厂接收 `(root, actions)`，返回 `update(model)` 和 `destroy()`。可直接使用工厂，也可通过插槽切换变体。销毁只移除组件自己的节点。模型按不可变快照传入，更新时用新对象。

- `createRegistry(defaultPreset)` 创建独立注册表。用 `registry.install(optionalVariants)` 安装可选样式。
- `registry.register(screen, id, factory, { replace: true })` 显式覆盖已有变体并返回撤销函数。未指定覆盖时拒绝重复注册。异步工厂可返回 Promise，组件本身的更新和销毁为同步操作。
- `registry.select(screen, id)` 设置后续更新使用的变体。未知 ID 回退到该插槽的 default 或首个预设。缺少整个插槽时抛错。
- `await slot.update(model, variant?)` 准备新变体，失败时拒绝 Promise 并保留旧界面。插槽容器提供 `data-openvn`、`data-screen` 和 `data-variant`。
- `await slot.update(null)` 卸载当前内容，插槽可复用。`slot.destroy()` 永久销毁插槽。选择和弹窗关闭时恢复焦点。
- `createLoading(root, { retry, cancel })` 接收 `phase, message, completed, total, canRetry, canCancel, retryLabel, cancelLabel`。只有 ready 会隐藏界面。
- `createInputDialog(root, { submitInput })` 接收 `requestId, title, defaultValue, buttonText, ruleText`。提交函数同步返回 false 表示校验失败。成功后由宿主关闭或更新请求。

| 默认插槽 | 模型 | 操作 |
| --- | --- | --- |
| title | title、canContinue、panels | start、resume、open |
| textbox | dialogId、speaker、segments、performing、textDelay、blocked、isRead | advance |
| choose | requestId、label、options | choose(requestId, id) |
| save / load | mode、page、pageSize、summaries、busy、error | selectPage、selectSlot |
| options | settings、values、busy | change(key, value) |
| menuPanel | panels、active | open、close |
| bottomControlPanel | auto、fast、panels、canPrevious、canAdvance | setAuto、setFast、quickSave、quickLoad、open、previous、advance |
| backlog | 含 speaker、text 的数组 | rewind(index) |
| flowchart | 含 chart、node、label、unlocked 的数组 | jump(chart, node) |
| extra | 含 name、locked 的数组 | preview(item)、stop |
| globalDialog | title、confirmText、cancelText | confirm、cancel |

对白仅对末段逐字显示，textDelay 单位为毫秒。允许 `<br>`、`<em>…</em>` 和 `<ruby>字<rt>zi</rt></ruby>`，其他标签原样显示。宿主决定何时补全、继续、暂停自动播放，或在没有可选项时提供恢复操作。鉴赏的 preview 可返回资源清理函数，否则组件调用 stop。

可选的 `createSaveController({ mode, pageSize, list, select, render })` 负责异步翻页与读写状态。list(page, pageSize) 返回档位摘要数组，select(slot) 执行读写，render(model) 刷新组件。将控制器作为存读档组件的 actions，调用 `selectPage(1)` 启动。页码从 1 开始，档位从 0 开始。离开界面时同时销毁组件和控制器。

默认操作栏的宿主应位于有定位的游戏容器内。菜单和设置在右上角，传入可选回调 `previous` 和 `advance` 后显示底部箭头。宿主用 `canPrevious` 表示能否回退，用 `canAdvance: false` 在选择或输入时禁止推进。

## DOM 舞台

```js
import { createDomStage } from '@charaorigin/openvn-ui/stage';

const stage = createDomStage(() => catalog);
const detach = stage.mount(container);
stage.driver.commit({
  bgName: 'hill.webp',
  layers: { 'figure:guide': { content: 'smile.webp', args: { left: true } } },
});
const cancel = stage.driver.start(
  { command: 'changeFigure', args: { id: 'guide', duration: 300 } },
  () => console.log('完成'),
);
```

容器需有明确尺寸和定位，例如 `position: relative; height: 60vh`。舞台调用 `catalog.acquireUrl(id)` 获取同步返回的 `{ url, release }`。背景和立绘分别使用 background/ 和 figure/ 路径。位置以 1920 × 1080 为基准。支持图层换图、基础变换、淡入淡出和纯文字 intro，不包含高级滤镜和粒子。

自然结束和 `stage.skip()` 各自最多通知一次。驱动返回的取消函数只清理动画，已经自行结算的宿主应调用该函数。`detach()` 允许重新挂载，`stage.driver.dispose()` 永久释放舞台。标题使用 `showTitle(catalog, name)` 和 `clearTitle()`，`thumbnail()` 返回缩略图。

## 测试

在本目录执行 `npm test` 和 `npm run test:browser`。浏览器测试使用本地 Chromium 或 Chrome。若未安装可执行 `npx playwright install chromium`。测试页面只加载原生 ESM 与 CSS，不需要启动其他工作区。
