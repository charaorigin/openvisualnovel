---
title: "stage.skip"
description: "立即结束当前换图动画。"
---

# stage.skip

[文档首页](../README.md) · [返回本章](README.md)

立即结束当前换图动画。

```text
stage.skip(): void
```

## 参数

无。

## 返回值与行为

让当前动画到达终点并通知完成，不代替引擎的 advance。

## 示例

```js
stage.skip()
```

使用 [createDomStage](createDomStage.md) 创建的 stage。显示画面前需先挂载。
