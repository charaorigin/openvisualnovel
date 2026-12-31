---
title: "ui.showDialog"
description: "显示或关闭确认框。"
---

# ui.showDialog

[文档首页](../README.md) · [返回本章](README.md)

显示或关闭确认框。

```text
ui.showDialog(dialog: Dialog | null): void
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `dialog` | `Dialog\|null` | 传 null 关闭 |
| `title` | `string` | 提示文本 |
| `confirmText?` | `string` | 确认按钮文案 |
| `cancelText?` | `string` | 取消按钮文案 |
| `onConfirm` | `()=>void\|Promise<void>` | 确认后执行 |
| `onCancel?` | `()=>void` | 取消后执行 |

## 返回值与行为

[globalDialog 插槽](GlobalDialogScreen.md) 在回调前关闭。调用 showDialog(null) 只清空内容。

## 示例

```tsx
import { useGameUI } from '@charaorigin/openvn-react'

export function Action() {
  const ui = useGameUI()
  return <button onClick={() => ui.showDialog({ title: '打开读档页面？', onConfirm: () => ui.open('load') })}>显示或关闭确认框</button>
}
```

需要 [GameProvider](GameProvider.md)。菜单及确认框由 [GameScreens](GameScreens.md) 渲染。
