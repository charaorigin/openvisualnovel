---
title: "createTextbox · 对白框"
description: "对白框。"
---

# createTextbox · 对白框

[文档首页](../README.md) · [返回本章](README.md)

在 `textbox` 插槽显示对白框。只对最后一段做逐字显示。宿主结算后将 performing 设为 false。 支持 `<br>`、`<em>` 和带 rt 的 ruby，其他标签原样显示。

桌面端对白栏居中，占容器宽度的 80%。可在容器上设置 `--ovn-textbox-width` 调整这个比例。视口宽度不超过 `60rem` 或主要输入设备为触屏时，横竖屏都占满容器宽度。文字自动换行，栏高随内容变化。

## createTextbox(root, actions)

`root` 是接收子节点的 HTMLElement。`actions` 提供下表回调，`model` 传给返回实例的 `update(model)`。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model.language?` | `string` | 内置标签语言，en 和 en-* 使用英文，其他值使用中文 |
| `model.labels?` | `Record<string,string>` | 覆盖内置标签中的个别文字 |
| `model.dialogId` | `string\|number` | 当前对白标识，换行时更新 |
| `model.speaker` | `string` | 说话人，旁白用空串 |
| `model.segments` | `string[]` | 按顺序拼接的对白段 |
| `model.performing` | `boolean` | 是否正在演出 |
| `model.textDelay` | `number` | 每字毫秒数，0 立即显示 |
| `model.blocked` | `boolean` | 禁止点击推进 |
| `model.isRead` | `boolean` | 是否显示已读标记 |
| `actions.advance` | `()=>void` | 点击后通知宿主补全或推进 |

返回 `{ update, destroy }`。状态变化时传入新模型，卸载时调用 `destroy()` 释放组件持有的节点和监听器。

## 示例

```js
import { createTextbox } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createTextbox(root, { advance: () => console.log('推进') })
view.update({ dialogId: 'line-1', speaker: '夏', segments: ['看，', '车来了。'], performing: true,
    textDelay: 35, blocked: false, isRead: false })
// 离开界面时调用 view.destroy()
```

需要运行时切换样式时使用 [mountSlot](mountSlot.md) 和 [预设](defaultPreset.md)。
