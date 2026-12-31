---
title: "createChoices · 分支选择"
description: "分支选择。"
---

# createChoices · 分支选择

[文档首页](../README.md) · [返回本章](README.md)

在 `choose` 插槽显示分支选择。禁用项不可点。接入引擎时使用 [engine.choose](../engine/choose.md)，每次读档后更新请求。`label` 会显示在选项上方，也用作按钮组的无障碍名称。

## createChoices(root, actions)

`root` 是接收子节点的 HTMLElement。`actions` 提供下表回调，`model` 传给返回实例的 `update(model)`。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model.language?` | `string` | 内置标签语言，en 和 en-* 使用英文，其他值使用中文 |
| `model.labels?` | `Record<string,string>` | 覆盖内置标签中的个别文字 |
| `model.requestId` | `string` | 本次请求标识 |
| `model.label` | `string` | 选择提示 |
| `model.options` | `ChoiceOption[]` | 每项含 id、text 两个字符串与 disabled 布尔值 |
| `actions.choose` | `(requestId,id)=>boolean\|void` | 按两个字符串标识提交，可返回是否接受 |

返回 `{ update, destroy }`。状态变化时传入新模型，卸载时调用 `destroy()` 释放组件持有的节点和监听器。

## 示例

```js
import { createChoices } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createChoices(root, { choose: (requestId, id) => { console.log(requestId, id); return true } })
view.update({ requestId: 'q1', label: '去哪儿？', options: [
    { id: '1', text: '进站', disabled: false },
    { id: '2', text: '上车', disabled: true }
  ] })
// 离开界面时调用 view.destroy()
```

需要运行时切换样式时使用 [mountSlot](mountSlot.md) 和 [预设](defaultPreset.md)。
