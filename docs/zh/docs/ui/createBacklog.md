---
title: "createBacklog · 对白回看"
description: "对白回看。"
---

# createBacklog · 对白回看

[文档首页](../README.md) · [返回本章](README.md)

在 `backlog` 插槽显示对白回看。用 [getBacklog](../engine/getBacklog.md) 映射检查点。排序会改变索引，需同步调整回调。

## createBacklog(root, actions)

`root` 是接收子节点的 HTMLElement。`actions` 提供下表回调，`model` 传给返回实例的 `update(model)`。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model` | `Array<{speaker:string,text:string}>` | 按原始顺序排列的说话人和正文 |
| `actions.rewind` | `(index:number)=>void` | 回溯到从 0 开始的下标 |

也可以把上表数组放进 `{ items, language, labels }` 传给 update。language 指定界面语言，labels 可覆盖内置文案。

返回 `{ update, destroy }`。状态变化时传入新模型，卸载时调用 `destroy()` 释放组件持有的节点和监听器。

## 示例

```js
import { createBacklog } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createBacklog(root, { rewind: index => console.log('回看', index) })
view.update([{ speaker: '夏', text: '站台在那边。' }])
// 离开界面时调用 view.destroy()
```

需要运行时切换样式时使用 [mountSlot](mountSlot.md) 和 [预设](defaultPreset.md)。
