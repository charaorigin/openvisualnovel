---
title: "useGameUI"
description: "控制面板和模态框。"
---

# useGameUI

[文档首页](../README.md) · [返回本章](README.md)

控制面板和模态框。

```text
useGameUI()
```

## 参数

无。

## 返回值与行为

返回 panel、dialog、open(panel)、close()、showDialog(dialog 或 null)、run(operation) 与 report(error)。run 接受同步或异步函数，将异常交给界面显示。对话框含 title、onConfirm，可选 onCancel、confirmText、cancelText。

## 示例

```tsx
import { useGameUI } from '@charaorigin/openvn-react'

export function Status() {
  const ui = useGameUI()
  return <button onClick={() => ui.open('options')}>设置</button>
}
```

在函数组件顶层调用。会话相关 Hook 需要 [GameProvider](GameProvider.md)。
