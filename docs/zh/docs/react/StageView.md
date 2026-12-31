---
title: "StageView"
description: "管理舞台的挂载和卸载。"
---

# StageView

[文档首页](../README.md) · [返回本章](README.md)

管理舞台的挂载和卸载。

```text
StageView(props)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `stage` | `StageMount` | 实现 mount(container: HTMLDivElement)，可返回清理函数 |

## 返回值与行为

返回舞台 div。布局生效后调用 mount，卸载或更换 stage 时运行清理函数。保持实例引用稳定，在 boot 前完成挂载。

## 示例

```tsx
import { StageView, type StageMount } from '@charaorigin/openvn-react'

export function Scene({ stage }: { stage: StageMount }) {
  return <StageView stage={stage} />
}
```

stage 见 [createPixiStage](createPixiStage.md)。
