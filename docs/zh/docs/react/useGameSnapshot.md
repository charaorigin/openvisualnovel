---
title: "useGameSnapshot"
description: "订阅剧情视图。"
---

# useGameSnapshot

[文档首页](../README.md) · [返回本章](README.md)

订阅剧情视图。

```text
useGameSnapshot()
```

## 参数

无。

## 返回值与行为

返回 GameView。阶段、场景、对白、选项、输入或播放状态变化时组件重新渲染。

## 示例

```tsx
import { useGameSnapshot } from '@charaorigin/openvn-react'

export function Status() {
  const view = useGameSnapshot()
  return <p>{view.dialog.join('')}</p>
}
```

在函数组件顶层调用。会话相关 Hook 需要 [GameProvider](GameProvider.md)。
