---
title: "session.replaceStage"
description: "替换计算中的舞台。"
---

# session.replaceStage

[文档首页](../README.md) · [返回本章](README.md)

替换计算中的舞台。

```text
session.replaceStage(stage: Stage): void
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `stage` | `Stage` | 结构与 initialStage 一致 |

## 返回值与行为

复制传入舞台并替换 calculation。需要调用 commitStage 发布。

## 示例

```js
session.replaceStage({ ...session.calculation, showText: '发车。' })
session.commitStage('start.txt')
```

session 来自 [createEngine 的托管重载](createEngine.md) 中的 `createRuntime(session)`。
