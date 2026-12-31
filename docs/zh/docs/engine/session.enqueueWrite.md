---
title: "session.enqueueWrite"
description: "串行执行异步写入。"
---

# session.enqueueWrite

[文档首页](../README.md) · [返回本章](README.md)

串行执行异步写入。

```text
session.enqueueWrite<T>(write: () => Promise<T>): Promise<T>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `write` | `()=>Promise<T>` | 写入函数，在前一次写入完成后启动 |

## 返回值与行为

返回当前写入的结果或错误。一次失败不会阻止后续写入。销毁时等待已登记操作。

## 示例

```js
const { memoryStorage } = await import('@charaorigin/openvn-engine')
const storage = memoryStorage()
await session.enqueueWrite(() => storage.setItem('progress', 1))
```

session 来自 [createEngine 的托管重载](createEngine.md) 中的 `createRuntime(session)`。
