---
title: "useLabels"
description: "读取本地化标签。"
---

# useLabels

[文档首页](../README.md) · [返回本章](README.md)

读取本地化标签。

```text
useLabels()
```

## 参数

无。

## 返回值与行为

返回 label(key) 函数。优先调用 options.translate(key, language)，否则按 language 选择英文或中文。没有 Provider 时也能使用默认中文。

## 示例

```tsx
import { useLabels } from '@charaorigin/openvn-react'

export function Status() {
  const label = useLabels()
  return <strong>{label('start')}</strong>
}
```

在函数组件顶层调用。会话相关 Hook 需要 [GameProvider](GameProvider.md)。
