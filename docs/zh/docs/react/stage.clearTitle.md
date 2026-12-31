---
title: "stage.clearTitle"
description: "移除标题背景。"
---

# stage.clearTitle

[文档首页](../README.md) · [返回本章](README.md)

移除标题背景。

```text
stage.clearTitle(): void
```

## 参数

无。

## 返回值与行为

释放背景图层。进入剧情后该图层也显示场景背景，清理时注意调用顺序。

## 示例

```js
stage.clearTitle()
```

使用 [createPixiStage](createPixiStage.md) 创建的 stage。显示画面前需先挂载。
