---
title: "createOptions · 设置滑杆"
description: "设置滑杆。"
---

# createOptions · 设置滑杆

[文档首页](../README.md) · [返回本章](README.md)

在 `options` 插槽显示设置滑杆。宿主可调用 [updateOptions](../engine/updateOptions.md) 保存新值并重新应用音量。

## createOptions(root, actions)

`root` 是接收子节点的 HTMLElement。`actions` 提供下表回调，`model` 传给返回实例的 `update(model)`。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model.settings` | `Setting[]` | 每项含 key、label 字符串，min、max、initial 数字及可选 step（默认 1） |
| `model.values` | `Record<string,unknown>` | 按 key 取当前值，缺省使用 initial |
| `model.busy` | `boolean` | 写入时禁用控件 |
| `actions.change` | `(key:string,value:number)=>void` | 提交单项新值 |

返回 `{ update, destroy }`。状态变化时传入新模型，卸载时调用 `destroy()` 释放组件持有的节点和监听器。

## 示例

```js
import { createOptions } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createOptions(root, { change: (key, value) => console.log(key, value) })
view.update({ settings: [{ key: 'volume', label: '音量', min: 0, max: 100, initial: 80 }],
    values: { volume: 55 }, busy: false })
// 离开界面时调用 view.destroy()
```

需要运行时切换样式时使用 [mountSlot](mountSlot.md) 和 [预设](defaultPreset.md)。
