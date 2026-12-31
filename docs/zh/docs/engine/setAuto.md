---
title: "setAuto"
description: "切换自动播放。"
---

# setAuto

[文档首页](../README.md) · [返回本章](README.md)

切换自动播放。

```text
engine.setAuto(enabled: boolean): void
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `enabled` | `boolean` | true 启用，false 停止自动播放 |

## 返回值与行为

在可交互的 playing 阶段生效，开启时关闭快进。默认每 900 毫秒检查一次，等待演出结束，不自动作答。

## 示例

```js
engine.setAuto(true)
console.log(engine.getSnapshot().auto)
```

示例中的 `engine` 由 [createEngine](createEngine.md) 创建。
