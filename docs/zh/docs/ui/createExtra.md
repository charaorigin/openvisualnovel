---
title: "createExtra · 鉴赏列表"
description: "鉴赏列表。"
---

# createExtra · 鉴赏列表

[文档首页](../README.md) · [返回本章](README.md)

在 `extra` 插槽显示鉴赏列表。锁定项禁用。预览资源由宿主管理，关闭面板时释放 URL。 preview 若同步返回清理函数，停止、换项或销毁时调用，否则回退到 stop。

## createExtra(root, actions)

`root` 是接收子节点的 HTMLElement。`actions` 提供下表回调，`model` 传给返回实例的 `update(model)`。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model` | `Artwork[]` | 每项含 kind（cg 或 bgm）、name、url、series 和可选布尔 locked |
| `actions.preview` | `(item:Artwork)=>void\|Cleanup` | 加载所选资源并预览 |
| `actions.stop` | `()=>void` | 停止预览并释放资源 |

也可以把上表数组放进 `{ items, language, labels }` 传给 update。language 指定界面语言，labels 可覆盖内置文案。

返回 `{ update, destroy }`。状态变化时传入新模型，卸载时调用 `destroy()` 释放组件持有的节点和监听器。

## 示例

```js
import { createExtra } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createExtra(root, { preview: item => console.log(item.url), stop: () => console.log('停止') })
view.update([{ kind: 'cg', name: '暮色', url: 'pier.webp', series: '车站', locked: false }])
// 离开界面时调用 view.destroy()
```

需要运行时切换样式时使用 [mountSlot](mountSlot.md) 和 [预设](defaultPreset.md)。
