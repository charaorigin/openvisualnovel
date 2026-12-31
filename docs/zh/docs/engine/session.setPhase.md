---
title: "session.setPhase"
description: "改变托管游戏阶段。"
---

# session.setPhase

[文档首页](../README.md) · [返回本章](README.md)

改变托管游戏阶段。

```text
session.setPhase(phase): void
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `phase` | `string` | title、playing 或 ended |

## 返回值与行为

启动前的 idle 阶段不接受切换。离开 playing 后对外清空当前对白和场景 ID。

## 示例

```js
session.setPhase('ended')
```

session 来自 [createEngine 的托管重载](createEngine.md) 中的 `createRuntime(session)`。
