---
title: "previewScene"
description: "从指定行预览编辑中的场景。"
---

# previewScene

[文档首页](../README.md) · [返回本章](README.md)

从指定行预览编辑中的场景。

```text
engine.previewScene(target: PreviewScene): Promise<void>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `target.sceneName` | `string` | 场景文件名 |
| `target.sentenceId` | `number` | 从 0 开始的有效语句下标 |
| `target.content?` | `string` | 覆盖文件正文，省略则读取文件 |
| `target.variables?` | `GameVariables` | 合并到游戏变量 |
| `target.keepStage?` | `boolean` | 默认 false，开启后保留已有舞台 |

## 返回值与行为

创建时需 `editor: true` 且已 boot。重置调用栈、停播并执行到下一处停顿。行号越界会拒绝。`preview: true` 单独控制输入与选项的自动处理。

## 示例

```js
await engine.previewScene?.({
  sceneName: 'draft.txt', sentenceId: 0,
  content: '站长:{name}，票收好。;', variables: { name: '阿禾' }
})
```

示例中的 `engine` 由 [createEngine](createEngine.md) 创建。
