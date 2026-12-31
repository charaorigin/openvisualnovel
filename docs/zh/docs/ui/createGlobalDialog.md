---
title: "createGlobalDialog · 确认对话框"
description: "确认对话框。"
---

# createGlobalDialog · 确认对话框

[文档首页](../README.md) · [返回本章](README.md)

在 `globalDialog` 插槽显示确认对话框。宿主收到回调后关闭对话框。需要文本输入请用输入组件。

## createGlobalDialog(root, actions)

`root` 是接收子节点的 HTMLElement。`actions` 提供下表回调，`model` 传给返回实例的 `update(model)`。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model.language?` | `string` | 内置标签语言，en 和 en-* 使用英文，其他值使用中文 |
| `model.labels?` | `Record<string,string>` | 覆盖内置标签中的个别文字 |
| `model.title` | `string` | 提示正文 |
| `model.confirmText?` | `string` | 确认按钮文案，默认确认 |
| `model.cancelText?` | `string` | 取消按钮文案，默认取消 |
| `actions.confirm` | `()=>void` | 确认操作 |
| `actions.cancel` | `()=>void` | 取消操作 |

返回 `{ update, destroy }`。状态变化时传入新模型，卸载时调用 `destroy()` 释放组件持有的节点和监听器。

## 示例

```js
import { createGlobalDialog } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createGlobalDialog(root, { confirm: () => view.destroy(), cancel: () => view.destroy() })
view.update({ title: '重新开始？', confirmText: '重新开始', cancelText: '留下' })
// 离开界面时调用 view.destroy()
```

需要运行时切换样式时使用 [mountSlot](mountSlot.md) 和 [预设](defaultPreset.md)。
