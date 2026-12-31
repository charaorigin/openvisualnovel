---
title: "createLoading"
description: "显示下载进度和重试操作。"
---

# createLoading

[文档首页](../README.md) · [返回本章](README.md)

显示下载进度和重试操作。

```text
createLoading(root, actions): Component
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `root` | `HTMLElement` | 挂载容器 |
| `actions.retry` | `()=>void` | 重试启动 |
| `actions.cancel` | `()=>void` | 取消启动 |
| `model.phase` | `string` | ready 隐藏，error 或 cancelled 进入失败视图 |
| `model.message` | `string` | 状态文案 |
| `model.completed?` | `number` | 已完成数量，默认 0 |
| `model.total?` | `number` | 正数表示总量，否则显示不定进度 |
| `model.canRetry` | `boolean` | 失败后能否重试 |
| `model.canCancel` | `boolean` | 加载中能否取消 |
| `model.retryLabel` | `string` | 重试按钮文字 |
| `model.cancelLabel` | `string` | 取消按钮文字 |

## 返回值与行为

返回 update(model) 和 destroy()。配合 [启动订阅](../engine/bootState.subscribe.md) 更新。

## 示例

```js
import { createLoading } from '@charaorigin/openvn-ui'
const view = createLoading(document.body, {
  retry: () => console.log('重试'), cancel: () => view.destroy()
})
view.update({ phase: 'download', message: '正在下载', completed: 7, total: 10,
  canRetry: false, canCancel: true, retryLabel: '重试', cancelLabel: '取消' })
```
