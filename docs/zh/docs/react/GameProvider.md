---
title: "GameProvider"
description: "为子组件提供会话、注册表与菜单状态。"
---

# GameProvider

[文档首页](../README.md) · [返回本章](README.md)

为子组件提供会话、注册表与菜单状态。

```text
GameProvider(props: GameProviderProps)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `engine` | `GameSession` | 由 [createEngine](../engine/createEngine.md) 返回的剧情会话 |
| `registry` | `ScreenRegistry` | 安装过预设的注册表 |
| `children?` | `ReactNode` | 舞台和界面 |
| `options.title?` | `string` | 标题文字 |
| `options.language?` | `string` | 优先采用快照语言，其次此值、列表首项、zh-CN |
| `options.languages?` | `LanguageOption[]` | 语言列表，默认读取 engine.languages，每项提供 code 和 label |
| `options.onLanguageChange?` | `(code:string)=>void\|Promise<void>` | 自定义语言切换，默认调用 [engine.setLanguage](../engine/setLanguage.md) |
| `options.translate?` | `(key:string,language:string)=>string` | 覆盖内置标签翻译 |
| `options.panels?` | `Panel[]` | 可用菜单 |
| `options.settings?` | `Setting[]` | 自定义设置，见 [设置](OptionsSingleScroll.md) |
| `options.nodes?` | `FlowNode[]` | 每项含 chart、node、label |
| `options.preview?` | `(item:Artwork)=>Cleanup` | 鉴赏预览，返回清理函数 |

## 返回值与行为

返回包裹子元素的上下文。打开菜单或确认框时暂停自动与快进，关闭后若舞台未改变则恢复。启动和销毁由宿主负责。

## 示例

```tsx
import { GameProvider, GameScreens, createScreenRegistry } from '@charaorigin/openvn-react'

import { defaultPreset } from '@charaorigin/openvn-react/screens'
import type { GameSession } from '@charaorigin/openvn-react'
const registry = createScreenRegistry()
registry.install(defaultPreset)
export function Player({ engine }: { engine: GameSession }) {
  return <GameProvider engine={engine} registry={registry} options={{ title: '末班车' }}>
    <GameScreens />
  </GameProvider>
}
```
