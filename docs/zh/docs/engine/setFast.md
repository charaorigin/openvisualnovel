---
title: "setFast"
description: "切换快进。"
---

# setFast

[文档首页](../README.md) · [返回本章](README.md)

切换快进。

```text
engine.setFast(enabled: boolean): void
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `enabled` | `boolean` | true 启用，false 停止快进 |

## 返回值与行为

开启时关闭自动播放。每 45 毫秒尝试结算演出或推进，选择和输入仍需提交。

## 示例

```js
engine.setFast(true)
console.log(engine.getSnapshot().fast)
engine.setFast(false)
```

示例中的 `engine` 由 [createEngine](createEngine.md) 创建。
