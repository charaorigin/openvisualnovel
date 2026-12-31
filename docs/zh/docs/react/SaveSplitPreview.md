---
title: "SaveSplitPreview"
description: "分栏预览存档。"
---

# SaveSplitPreview

[文档首页](../README.md) · [返回本章](README.md)

分栏预览存档。用于 `save` 插槽，由 `optionalVariants` 提供变体 `split-preview`。第 2 页的第一个档位在每页 10 格时为 10。读取模式下空档禁用。

## 属性 · SaveProps

组件接收 `model` 和 `actions` 两个属性，返回 React 元素。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model.mode` | `string` | save 写入，load 读取 |
| `model.page` | `number` | 从 1 开始的页码 |
| `model.pageSize` | `number` | 每页正整数档位数 |
| `model.summaries` | `SaveSummary[]` | 含 slot（从 0 开始）、sceneId、text、saveTime、previewImage |
| `model.busy` | `boolean` | 读写时禁用档位 |
| `model.error?` | `string` | 读写失败提示 |
| `actions.selectPage` | `(page:number)=>void` | 选择目标页 |
| `actions.selectSlot` | `(slot:number)=>void` | 选择绝对档位编号 |

## 独立渲染

```tsx
import { SaveSplitPreview } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <SaveSplitPreview
    model={{ mode: 'save', page: 1, pageSize: 10, busy: false, summaries: [
    { slot: 0, sceneId: 'start.txt', text: '列车进站了', saveTime: '2026-01-02T08:00:00Z', previewImage: '' }
  ] }}
    actions={{ selectPage: console.log, selectSlot: console.log }}
  />
}
```

## 交给引擎驱动

在 [GameProvider](GameProvider.md) 使用的 [registry](createScreenRegistry.md) 上执行以下操作，再通过 [ScreenSlot](ScreenSlot.md) 或 [GameScreens](GameScreens.md) 渲染。

```ts
registry.select('save', 'split-preview')
```

需要先安装 [optionalVariants](optionalVariants.md)。
