---
title: "BacklogScreen"
description: "对白回看。"
---

# BacklogScreen

[文档首页](../README.md) · [返回本章](README.md)

对白回看。用于 `backlog` 插槽，由 `defaultPreset` 提供变体 `default`。用 [getBacklog](../engine/getBacklog.md) 映射检查点。排序会改变索引，需同步调整回调。

## 属性 · BacklogProps

组件接收 `model` 和 `actions` 两个属性，返回 React 元素。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model` | `Array<{speaker:string,text:string}>` | 按原始顺序排列的说话人和正文 |
| `actions.rewind` | `(index:number)=>void` | 回溯到从 0 开始的下标 |

## 独立渲染

```tsx
import { BacklogScreen } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <BacklogScreen
    model={[{ speaker: '夏', text: '站台在那边。' }]}
    actions={{ rewind: index => console.log('回看', index) }}
  />
}
```

## 交给引擎驱动

在 [GameProvider](GameProvider.md) 使用的 [registry](createScreenRegistry.md) 上执行以下操作，再通过 [ScreenSlot](ScreenSlot.md) 或 [GameScreens](GameScreens.md) 渲染。

```ts
registry.select('backlog', 'default')
```
