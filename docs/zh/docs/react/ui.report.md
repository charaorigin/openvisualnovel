---
title: "ui.report"
description: "在当前玩家内显示错误。"
---

# ui.report

[文档首页](../README.md) · [返回本章](README.md)

在当前玩家内显示错误。

```text
ui.report(error: unknown): void
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `error` | `unknown` | Error 对象或可转换为文本的值 |

## 返回值与行为

显示可关闭的 alert，Error 使用 message。

## 示例

```tsx
import { useGameUI } from '@charaorigin/openvn-react'

export function Action() {
  const ui = useGameUI()
  return <button onClick={() => ui.report(new Error('未找到该档位'))}>在当前玩家内显示错误</button>
}
```

需要 [GameProvider](GameProvider.md)。菜单及确认框由 [GameScreens](GameScreens.md) 渲染。
