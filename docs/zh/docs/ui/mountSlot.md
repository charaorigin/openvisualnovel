---
title: "mountSlot"
description: "将注册表中的屏幕挂入容器。"
---

# mountSlot

[文档首页](../README.md) · [返回本章](README.md)

将注册表中的屏幕挂入容器。

```text
mountSlot(root, registry, screen, actions = {}): Slot
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `root` | `HTMLElement` | 外层容器 |
| `registry` | `Registry` | createRegistry 的返回值 |
| `screen` | `string` | 插槽名，如 choose |
| `actions?` | `object` | 传入工厂的事件回调集合，默认空 |

## 返回值与行为

返回异步 update(model, variant?) 与同步 destroy()。异步工厂完成前保留旧屏幕，已失效的操作不会转发。

## 示例

```js
import { createRegistry, defaultPreset, mountSlot } from '@charaorigin/openvn-ui'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('main'))
const slot = mountSlot(root, createRegistry(defaultPreset), 'choose', {
  choose(requestId, id) {
    console.log(requestId, id)
    void slot.update(null)
  }
})
await slot.update({
  requestId: 'q1', label: '去哪儿？',
  options: [{ id: '1', text: '进站', disabled: false }]
})
```
