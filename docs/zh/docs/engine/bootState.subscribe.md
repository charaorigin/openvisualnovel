---
title: "bootState.subscribe"
description: "监听初始化和分包加载进度。"
---

# bootState.subscribe

[文档首页](../README.md) · [返回本章](README.md)

监听初始化和分包加载进度。

```text
engine.bootState.subscribe(listener: () => void): Cancel
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `listener` | `()=>void` | 状态更新时调用，无实参 |

## 返回值与行为

返回退订函数。订阅时不会立刻通知，可主动读取一次当前进度。

## 示例

```js
const log = () => console.log(engine.bootState.getSnapshot().phase)
const off = engine.bootState.subscribe(log)
log()
try { await engine.boot() } finally { off() }
```

示例中的 `engine` 由 [createEngine](createEngine.md) 创建。
