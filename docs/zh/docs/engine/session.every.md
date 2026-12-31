---
title: "session.every"
description: "定期执行托管回调。"
---

# session.every

[文档首页](../README.md) · [返回本章](README.md)

定期执行托管回调。

```text
session.every(callback, ms): Cancel
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `()=>void` | 每次触发的函数 |
| `ms` | `number` | 间隔毫秒数 |

## 返回值与行为

返回停止函数，销毁时自动停止。

## 示例

```js
const stop = session.every(() => console.log(session.fast), 1000)
session.after(stop, 5000)
```

session 来自 [createEngine 的托管重载](createEngine.md) 中的 `createRuntime(session)`。
