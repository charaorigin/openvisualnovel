# @charaorigin/openvn-react

React 18 组件包，当前为私有工作区。可以单独复制本目录安装和测试。宿主提供 React、ReactDOM 和符合 [GameSession](src/session.ts) 的对象。组件包的依赖、类型声明、构建和默认测试均不需要其他 OpenVN 工作区。

## 完整界面

先创建注册表并安装预设，再挂载 Provider 和屏幕，最后由宿主启动已有会话。下面的 `session` 由调用方创建。使用 React 18 的 `flushSync` 确保启动任务开始前已经提交 Loading 和可选舞台容器。

```tsx
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import {
  GameProvider,
  GameScreens,
  createScreenRegistry,
  type GameSession,
} from '@charaorigin/openvn-react'
import {
  defaultPreset,
  optionalVariants,
  CardChoices,
} from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

interface HostSession extends GameSession {
  boot(): Promise<void>
  dispose(): Promise<void>
}

export function mountGame(container: HTMLElement, session: HostSession) {
  const registry = createScreenRegistry()
  registry.install(defaultPreset)
  registry.install(optionalVariants)
  const removeCards = registry.register('choose', 'cards', CardChoices)
  registry.select('choose', 'cards')

  const root = createRoot(container)
  flushSync(() => {
    root.render(
      <GameProvider engine={session} registry={registry} options={{ title: '灯塔' }}>
        <GameScreens />
      </GameProvider>
    )
  })

  void session.boot().catch(console.error)

  return async () => {
    root.unmount()
    removeCards()
    await session.dispose()
  }
}
```

[独立消费页](test/fixtures/host/main.tsx)同时展示完整和精简界面。精简界面安装 `minimalPreset`，在 Provider 内挂载 `Loading`、`ScreenSlot screen="textbox"` 与 `ScreenSlot screen="choose"`。宿主自行开始剧情。若作品包含输入命令，还需挂载 `InputDialog`。仅使用展示组件时可直接给组件传入 `model` 与 `actions`。

- `GameScreens` 负责启动状态、菜单、选择、输入、确认弹窗与焦点。宿主使用 `useGameUI()` 的 `open`、`close`、`showDialog` 操作本实例。
- `options` 可设置标题、语言、翻译函数、面板列表、流程图节点和设置范围。音量等设置经 `updateOptions` 持久化，由宿主将值应用到对应驱动。鉴赏的 `preview(item)` 需返回停止函数。
- `StageView` 接受带 `mount(container)` 的对象，挂载函数可返回清理函数。将其与 `GameScreens` 并列渲染。视频可用 `VideoOverlay`，资源定位、驱动创建和释放由宿主管理。
- CSS 只需导入一次。主题变量定义在 [theme.css](src/styles/theme.css)。默认规则使用 CSS 级联层，动态变体样式使用浏览器的 `@scope` 支持。

## 语言选择

语言菜单支持触屏、方向键、Enter 确认和 Esc 收起。自动化测试可通过 `combobox` 打开菜单，再点击对应的 `option`。玻璃底色和前景文字分别可用 `--ovn-glass` 和 `--ovn-glass-ink` 调整。

`GameScreens` 从 `options.languages` 或 `engine.languages` 获取可用语言。选择器仅在配置了语言列表的首页显示。使用支持语言切换的会话时，组件调用 `engine.setLanguage(code)`，Provider 按快照中的 `language` 更新界面。宿主也可通过 `options.language` 和 `options.onLanguageChange` 受控管理语言。后者会接管切换操作，宿主需要同步剧本。自定义界面翻译可传入 `options.translate(key, language)`。

独立组件无需 Provider，选项和显示顺序完全由调用方传入。

```tsx
import { LanguageSelector } from '@charaorigin/openvn-react'

<LanguageSelector
  languages={availableLanguages}
  language={currentLanguage}
  label="语言"
  onChange={changeLanguage}
/>
```

`availableLanguages` 是只读的 `{ code: string, label: string }[]`，`changeLanguage` 接收所选代码。可通过 `disabled` 暂停交互。

## Pixi 舞台

通过 `@charaorigin/openvn-react/pixi` 导入 [createPixiStage](src/pixi/createPixiStage.ts)。`pixi.js` 随组件包安装，主入口和屏幕预设均不会加载它。舞台只读取[渲染所需的字段](src/pixi/contracts.ts)，无需直接导入 Engine。

在创建会话时调用一次 `createPixiStage`。传入的函数在剧情渲染时返回资源目录。把 `stage.driver` 和 `stage.thumbnail` 交给引擎，在 `GameProvider` 中将 `<StageView stage={stage} />` 放在 `<GameScreens />` 前面。使用 `flushSync` 完成挂载后再启动引擎。

加载标题时直接调用 `await stage.showTitle(catalog, name)`，因为此时本次启动的资源目录尚未正式启用。将 `stage.clearTitle` 注册为启动取消回调。组件卸载时释放纹理、资源 URL、天气动画和画布。引擎调用 `stage.driver.dispose()` 后，舞台不再接受重新挂载。

见[独立 React 例子](test/fixtures/pixi/main.tsx)和[浏览器测试](test/browser/pixi.spec.ts)。后者检查严格模式重复挂载、标题取消、缩略图像素及资源释放。

## 预设与插槽

[预设实现](src/screens/preset.ts)使用以下 12 个默认 ID 和 12 个可选 ID。组件按相同的插槽语义重新实现，布局适应容器宽度。精简预设包含 `textbox` 和 `choose` 的默认项。示例 `CardChoices` 额外注册，未计入表内。

| 插槽 | defaultPreset | optionalVariants |
| --- | --- | --- |
| title | default | classic、editorial-right |
| textbox | default | bare、black、classic |
| choose | default | sleek-dark |
| save | grid-2x5 | list-vertical、split-preview |
| load | grid-2x5 | list-vertical、split-preview |
| options | tabbed-classic | single-scroll |
| extra | gallery-classic | split-tabs |
| menuPanel | default | — |
| bottomControlPanel | default | — |
| globalDialog | default | — |
| backlog | default | — |
| flowchart | default | — |

`select(screen, id)` 优先于 `select(screen, id, 'template')`，缺失时查找下一层并最终回到默认项。注册同名项需传入 `{ replace: true }`，旧撤销函数不会清除新版本。异步 `load` 将组件、CSS 和编辑元数据一起提交，过期请求返回 `false`。加载失败保留上一版本并拒绝 Promise，渲染异常显示默认项。缺少可用组件时显示插槽名和重试按钮。

## 外部模板接口

宿主从 `@charaorigin/openvn-react/legacy` 显式调用 `installGlobalUiSdk()` 后加载插件。仅应执行信任的模板脚本。参见[加载示例](test/fixtures/host/templates.ts)。

| 能力 | 已实现范围 |
| --- | --- |
| 版本 | 显式 `uiApiVersion` 接受 1、1.0、1.0.0。缺省时识别 `openvn-version` 的 1.0.0。未知版本或 `uiMode: legacy` 回退 |
| 模块 | `default` 或 `Screen` 组件、`parts`、`defaultCssText`、外部 CSS 和编辑元数据。宿主负责 URL、SCSS 编译和模块读取 |
| SDK | `__OPENVN_UI_SDK__` 提供 React、ReactDOM、JSX 运行时、Emotion、图标、资源 URL、基础文本分行与屏幕标记。宿主可以提供自己的 SDK |
| 旧属性 | 提供选择、标题、对白、确认弹窗与存读档映射。其余插件可用 `LegacySource.mapProps` 适配。默认摘要映射使用从 1 开始的档位，完整旧档由宿主提供转换函数 |
| 验证 | [包内样本](test/fixtures/legacy/)验证 React 和 JSX 运行时编写的选择界面能触发剧情跳转 |

## 验证

在本目录安装依赖后运行以下命令。浏览器测试优先使用 Playwright Chromium，未安装时尝试系统 Chrome。

```powershell
npm run typecheck
npm test
npm run test:browser
npm run host
```

在 Vite 输出的本机地址打开 `/test/fixtures/host/`。包内宿主只使用模拟会话，可用 `?mode=input`、`?mode=dialog`、`?mode=legacy` 切换场景。完整仓库中的真实会话联调位于 `tests/react/`，在仓库根目录执行 `npm run test:react-integration`。
