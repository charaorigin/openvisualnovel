---
title: "createFlowchart · 剧情流程图"
description: "剧情流程图。"
---

# createFlowchart · 剧情流程图

[文档首页](../README.md) · [返回本章](README.md)

在 `flowchart` 插槽显示剧情流程图。未解锁节点禁用。可对照 [unlockedNodes](../engine/unlockedNodes.md) 返回的键填充 unlocked。

## createFlowchart(root, actions)

`root` 是接收子节点的 HTMLElement。`actions` 提供下表回调，`model` 传给返回实例的 `update(model)`。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model` | `FlowItem[]` | 每项含 chart、node、label 三个字符串以及 unlocked 布尔值 |
| `actions.jump` | `(chart:string,node:string)=>void` | 跳到指定已解锁节点 |

也可以把上表数组放进 `{ items, language, labels }` 传给 update。language 指定界面语言，labels 可覆盖内置文案。

返回 `{ update, destroy }`。状态变化时传入新模型，卸载时调用 `destroy()` 释放组件持有的节点和监听器。

## 示例

```js
import { createFlowchart } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createFlowchart(root, { jump: (chart, node) => console.log(chart, node) })
view.update([{ chart: 'main', node: 'a', label: '站台', unlocked: true }])
// 离开界面时调用 view.destroy()
```

需要运行时切换样式时使用 [mountSlot](mountSlot.md) 和 [预设](defaultPreset.md)。
