---
title: "session.onDispose"
description: "登记会话销毁回调。"
---

# session.onDispose

[文档首页](../README.md) · [返回本章](README.md)

登记会话销毁回调。

```text
session.onDispose(cleanup): Cancel
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `cleanup` | `()=>void` | 同步清理动作 |

## 返回值与行为

返回注销函数。若会话已销毁，立即清理。

## 示例

```js
const off = session.onDispose(() => console.log('会话结束'))
```

session 来自 [createEngine 的托管重载](createEngine.md) 中的 `createRuntime(session)`。
