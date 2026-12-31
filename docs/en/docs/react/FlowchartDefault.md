---
title: "FlowchartDefault"
description: "Story nodes."
---

# FlowchartDefault

[Docs home](../README.md) · [Back to chapter](README.md)

Story nodes. `defaultPreset` provides the `default` variant for the `flowchart` slot. Locked nodes are disabled. Set unlocked by matching the keys from [unlockedNodes](../engine/unlockedNodes.md).

## Props · FlowchartProps

The component accepts `model` and `actions` props and returns a React element. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model` | `FlowItem[]` | Each entry has chart, node and label strings and an unlocked boolean |
| `actions.jump` | `(chart:string,node:string)=>void` | Jump to an unlocked node |

## Standalone rendering

```tsx
import { FlowchartDefault } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <FlowchartDefault
    model={[{ chart: 'main', node: 'a', label: 'Platform', unlocked: true }]}
    actions={{ jump: (chart, node) => console.log(chart, node) }}
  />
}
```

## Engine integration

Run the following on the [registry](createScreenRegistry.md) passed to [GameProvider](GameProvider.md), then render with [ScreenSlot](ScreenSlot.md) or [GameScreens](GameScreens.md).

```ts
registry.select('flowchart', 'default')
```
