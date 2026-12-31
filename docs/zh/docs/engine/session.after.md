---
title: "session.after"
description: "在指定延迟后执行一次回调。"
---

# session.after

[文档首页](../README.md) · [返回本章](README.md)

在指定延迟后执行一次回调。

```text
session.after(callback, ms): Cancel
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `()=>void` | 到期执行的函数 |
| `ms` | `number` | 延迟毫秒数 |

## 返回值与行为

返回取消函数，销毁时自动取消未触发的计时器。

## 示例

```js
const cancel = session.after(() => session.setPhase('ended'), 1000)
```

session 来自 [createEngine 的托管重载](createEngine.md) 中的 `createRuntime(session)`。
