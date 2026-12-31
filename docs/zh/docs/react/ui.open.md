---
title: "ui.open"
description: "显示菜单面板。"
---

# ui.open

[文档首页](../README.md) · [返回本章](README.md)

显示菜单面板。

```text
ui.open(panel: Panel): void
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `panel` | `Panel` | save、load、options、backlog、flowchart 或 extra |

## 返回值与行为

更新 ui.panel。[GameScreens](GameScreens.md) 会挂载对应内容。

## 示例

```tsx
import { useGameUI } from '@charaorigin/openvn-react'

export function Action() {
  const ui = useGameUI()
  return <button onClick={() => ui.open('options')}>显示菜单面板</button>
}
```

需要 [GameProvider](GameProvider.md)。菜单及确认框由 [GameScreens](GameScreens.md) 渲染。
