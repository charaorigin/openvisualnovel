---
title: "stage.driver.start"
description: "触发一次舞台演出。"
---

# stage.driver.start

[文档首页](../README.md) · [返回本章](README.md)

触发一次舞台演出。

```text
stage.driver.start(intent)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `intent` | `Intent` | 含 command、content 和 args，intro 文本用竖线换行 |

## 返回值与行为

无返回值。当前只处理 intro，换图和天气由 commit 处理。

## 示例

```js
stage.driver.start({ command: 'intro', content: '第一章|末班车', args: {} })
```

使用 [createPixiStage](createPixiStage.md) 创建的 stage。显示画面前需先挂载。
