---
title: "stage.driver.start"
description: "触发一次舞台演出。"
---

# stage.driver.start

[文档首页](../README.md) · [返回本章](README.md)

触发一次舞台演出。

```text
stage.driver.start(intent, complete)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `intent` | `Intent` | 含 command、content 和 args，intro 文本用竖线换行 |
| `complete` | `()=>void` | 淡入淡出完成时通知引擎 |

## 返回值与行为

有效换图动画返回取消函数，否则返回 undefined。换图需先 commit，再同步 start，并设置正数 duration（毫秒）。取消只清理动画。

## 示例

```js
stage.driver.start({ command: 'intro', content: '第一章|末班车', args: {} }, () => console.log('完成'))
```

使用 [createDomStage](createDomStage.md) 创建的 stage。显示画面前需先挂载。
