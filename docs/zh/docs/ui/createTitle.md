---
title: "createTitle · 标题"
description: "标题。"
---

# createTitle · 标题

[文档首页](../README.md) · [返回本章](README.md)

在 `title` 插槽显示标题。没有可用存档时禁用继续按钮。

## createTitle(root, actions)

`root` 是接收子节点的 HTMLElement。`actions` 提供下表回调，`model` 传给返回实例的 `update(model)`。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model.language?` | `string` | 内置标签语言，en 和 en-* 使用英文，其他值使用中文 |
| `model.labels?` | `Record<string,string>` | 覆盖内置标签中的个别文字 |
| `model.title` | `string` | 作品名 |
| `model.canContinue` | `boolean` | 是否允许继续游戏 |
| `actions.start` | `()=>void` | 开始新游戏 |
| `actions.resume` | `()=>void` | 载入最近的普通存档 |
| `model.panels` | `Panel[]` | 可打开的面板名，支持 save、load、options、backlog、flowchart、extra |
| `actions.open` | `(panel:Panel)=>void` | 打开指定面板 |

返回 `{ update, destroy }`。状态变化时传入新模型，卸载时调用 `destroy()` 释放组件持有的节点和监听器。

## 示例

```js
import { createTitle } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createTitle(root, { start: () => console.log('开始'), resume: () => console.log('继续'), open: console.log })
view.update({ title: '末班车', canContinue: false, panels: ['load', 'options'] })
// 离开界面时调用 view.destroy()
```

需要运行时切换样式时使用 [mountSlot](mountSlot.md) 和 [预设](defaultPreset.md)。
