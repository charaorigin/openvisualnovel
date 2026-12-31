---
title: "ui.close"
description: "关闭菜单面板。"
---

# ui.close

[文档首页](../README.md) · [返回本章](README.md)

关闭菜单面板。

```text
ui.close(): void
```

## 参数

无。

## 返回值与行为

将 ui.panel 设为 null。关闭确认框使用 showDialog(null)。

## 示例

```tsx
import { useGameUI } from '@charaorigin/openvn-react'

export function Action() {
  const ui = useGameUI()
  return <button onClick={() => ui.close()}>关闭菜单面板</button>
}
```

需要 [GameProvider](GameProvider.md)。菜单及确认框由 [GameScreens](GameScreens.md) 渲染。
