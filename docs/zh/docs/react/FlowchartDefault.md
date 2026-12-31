---
title: "FlowchartDefault"
description: "剧情节点列表。"
---

# FlowchartDefault

[文档首页](../README.md) · [返回本章](README.md)

剧情节点列表。用于 `flowchart` 插槽，由 `defaultPreset` 提供变体 `default`。未解锁节点禁用。可对照 [unlockedNodes](../engine/unlockedNodes.md) 返回的键填充 unlocked。

## 属性 · FlowchartProps

组件接收 `model` 和 `actions` 两个属性，返回 React 元素。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model` | `FlowItem[]` | 每项含 chart、node、label 三个字符串以及 unlocked 布尔值 |
| `actions.jump` | `(chart:string,node:string)=>void` | 跳到指定已解锁节点 |

## 独立渲染

```tsx
import { FlowchartDefault } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <FlowchartDefault
    model={[{ chart: 'main', node: 'a', label: '站台', unlocked: true }]}
    actions={{ jump: (chart, node) => console.log(chart, node) }}
  />
}
```

## 交给引擎驱动

在 [GameProvider](GameProvider.md) 使用的 [registry](createScreenRegistry.md) 上执行以下操作，再通过 [ScreenSlot](ScreenSlot.md) 或 [GameScreens](GameScreens.md) 渲染。

```ts
registry.select('flowchart', 'default')
```
