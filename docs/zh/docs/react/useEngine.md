---
title: "useEngine"
description: "取得当前 GameSession。"
---

# useEngine

[文档首页](../README.md) · [返回本章](README.md)

取得当前 GameSession。

```text
useEngine()
```

## 参数

无。

## 返回值与行为

返回 [GameProvider](GameProvider.md) 注入的会话，不单独订阅快照。用来发出命令，显示状态请用 [useGameSnapshot](useGameSnapshot.md)。

## 示例

```tsx
import { useEngine } from '@charaorigin/openvn-react'

export function Status() {
  const engine = useEngine()
  return <button onClick={() => engine.advance()}>下一句</button>
}
```

在函数组件顶层调用。会话相关 Hook 需要 [GameProvider](GameProvider.md)。
