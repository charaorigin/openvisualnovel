---
title: "createMenuPanel · 菜单导航"
description: "菜单导航。"
---

# createMenuPanel · 菜单导航

[文档首页](../README.md) · [返回本章](README.md)

在 `menuPanel` 插槽显示菜单导航。导航只负责切换，内容由相应插槽显示。

## createMenuPanel(root, actions)

`root` 是接收子节点的 HTMLElement。`actions` 提供下表回调，`model` 传给返回实例的 `update(model)`。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model.language?` | `string` | 内置标签语言，en 和 en-* 使用英文，其他值使用中文 |
| `model.labels?` | `Record<string,string>` | 覆盖内置标签中的个别文字 |
| `model.active` | `Panel` | 当前面板 |
| `actions.close` | `()=>void` | 关闭菜单 |
| `model.panels` | `Panel[]` | 可打开的面板名，支持 save、load、options、backlog、flowchart、extra |
| `actions.open` | `(panel:Panel)=>void` | 打开指定面板 |

返回 `{ update, destroy }`。状态变化时传入新模型，卸载时调用 `destroy()` 释放组件持有的节点和监听器。

## 示例

```js
import { createMenuPanel } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createMenuPanel(root, { open: console.log, close: () => console.log('关闭') })
view.update({ active: 'load', panels: ['load', 'options'] })
// 离开界面时调用 view.destroy()
```

需要运行时切换样式时使用 [mountSlot](mountSlot.md) 和 [预设](defaultPreset.md)。
