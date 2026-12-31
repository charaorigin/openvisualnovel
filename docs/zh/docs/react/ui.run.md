---
title: "ui.run"
description: "执行操作并向玩家展示异常。"
---

# ui.run

[文档首页](../README.md) · [返回本章](README.md)

执行操作并向玩家展示异常。

```text
ui.run(operation): void
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operation` | `()=>void\|Promise<void>` | 需要捕获异常的操作 |

## 返回值与行为

按 InterfaceState 接口作为无返回值操作使用。同步异常和 Promise 拒绝都交给 report。

## 示例

```tsx
import { useGameUI } from '@charaorigin/openvn-react'

export function Action() {
  const ui = useGameUI()
  return <button onClick={() => ui.run(async () => { ui.open('backlog') })}>执行操作并向玩家展示异常</button>
}
```

需要 [GameProvider](GameProvider.md)。菜单及确认框由 [GameScreens](GameScreens.md) 渲染。
