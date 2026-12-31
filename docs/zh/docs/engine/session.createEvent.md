---
title: "session.createEvent"
description: "建立当前会话的事件通道。"
---

# session.createEvent

[文档首页](../README.md) · [返回本章](README.md)

建立当前会话的事件通道。

```text
session.createEvent<T>(): SessionEvent<T>
```

## 参数

无。

## 返回值与行为

返回 on、off、emit。on(callback, id?) 和 off(callback, id?) 按同一回调引用和通道名增删监听器，emit(message?, id?) 同步发送，id 默认为空串。会话销毁后清空。

## 示例

```js
const event = session.createEvent()
const receive = message => console.log(message)
event.on(receive, 'station')
event.emit('到站', 'station')
event.off(receive, 'station')
```

session 来自 [createEngine 的托管重载](createEngine.md) 中的 `createRuntime(session)`。
