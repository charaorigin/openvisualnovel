---
title: "useBootState"
description: "订阅启动状态。"
---

# useBootState

[文档首页](../README.md) · [返回本章](README.md)

订阅启动状态。

```text
useBootState()
```

## 参数

无。

## 返回值与行为

返回 BootState，含 phase、completed 和可选的 total、unit、error。不要把未知总量当作百分比。

## 示例

```tsx
import { useBootState } from '@charaorigin/openvn-react'

export function Status() {
  const boot = useBootState()
  return <p>{boot.phase} {boot.completed} / {boot.total ?? '…'}</p>
}
```

在函数组件顶层调用。会话相关 Hook 需要 [GameProvider](GameProvider.md)。
