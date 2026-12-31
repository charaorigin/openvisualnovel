---
title: "subscribe"
description: "订阅游戏快照变化。"
---

# subscribe

[文档首页](../README.md) · [返回本章](README.md)

订阅游戏快照变化。

```text
engine.subscribe(listener: () => void): Cancel
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `listener` | `()=>void` | 发布快照时同步调用，回调内重新取值 |

## 返回值与行为

返回取消订阅函数。监听器适合刷新显示，避免在发布过程中递归推进。

## 示例

```js
const render = () => console.log(engine.getSnapshot().dialog.join(''))
const off = engine.subscribe(render)
render()
await engine.start()
off()
```

示例中的 `engine` 由 [createEngine](createEngine.md) 创建。
