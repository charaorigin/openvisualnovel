---
title: "session.commitStage"
description: "提交计算结果。"
---

# session.commitStage

[文档首页](../README.md) · [返回本章](README.md)

提交计算结果。

```text
session.commitStage(sceneId?: string): void
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `sceneId?` | `string` | 缺省使用 sceneManager 中当前场景名 |

## 返回值与行为

复制 calculation 到 committed。playing 阶段发布对话，优先使用 currentDialogSegments，缺省使用 showText。

## 示例

```js
session.calculation.showText = '欢迎乘车。'
session.commitStage('station.txt')
```

session 来自 [createEngine 的托管重载](createEngine.md) 中的 `createRuntime(session)`。
