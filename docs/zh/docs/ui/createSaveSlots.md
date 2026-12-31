---
title: "createSaveSlots · 存读档列表"
description: "存读档列表。"
---

# createSaveSlots · 存读档列表

[文档首页](../README.md) · [返回本章](README.md)

在 `save` 或 `load` 插槽显示存读档列表。第 2 页的第一个档位在每页 10 格时为 10。读取模式下空档禁用。 可用 [createSaveController](createSaveController.md) 接管翻页和忙碌状态。

## createSaveSlots(root, actions)

`root` 是接收子节点的 HTMLElement。`actions` 提供下表回调，`model` 传给返回实例的 `update(model)`。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model.language?` | `string` | 内置标签语言，en 和 en-* 使用英文，其他值使用中文 |
| `model.labels?` | `Record<string,string>` | 覆盖内置标签中的个别文字 |
| `model.mode` | `string` | save 写入，load 读取 |
| `model.page` | `number` | 从 1 开始的页码 |
| `model.pageSize` | `number` | 每页正整数档位数 |
| `model.summaries` | `SaveSummary[]` | 含 slot（从 0 开始）、sceneId、text、saveTime、previewImage |
| `model.busy` | `boolean` | 读写时禁用档位 |
| `model.error?` | `string` | 读写失败提示 |
| `actions.selectPage` | `(page:number)=>void` | 选择目标页 |
| `actions.selectSlot` | `(slot:number)=>void` | 选择绝对档位编号 |

返回 `{ update, destroy }`。状态变化时传入新模型，卸载时调用 `destroy()` 释放组件持有的节点和监听器。

## 示例

```js
import { createSaveSlots } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createSaveSlots(root, { selectPage: console.log, selectSlot: console.log })
view.update({ mode: 'save', page: 1, pageSize: 10, busy: false, summaries: [
    { slot: 0, sceneId: 'start.txt', text: '列车进站了', saveTime: '2026-01-02T08:00:00Z', previewImage: '' }
  ] })
// 离开界面时调用 view.destroy()
```

需要运行时切换样式时使用 [mountSlot](mountSlot.md) 和 [预设](defaultPreset.md)。
