---
title: "InputDialog"
description: "处理剧本要求的文本输入。"
---

# InputDialog

[文档首页](../README.md) · [返回本章](README.md)

处理剧本要求的文本输入。

```text
InputDialog()
```

## 参数

无。

## 返回值与行为

无 input 请求或尚未 ready 时返回 null。监听输入法组合事件，校验失败时显示 ruleText，requestId 变化时重建表单。

## 示例

```tsx
import { InputDialog } from '@charaorigin/openvn-react'

<InputDialog />
```

放在 [GameProvider](GameProvider.md) 内。若已使用 GameScreens，请避免重复挂载其内部组件。
