---
title: "getSnapshot"
description: "获取当前只读游戏画面。"
---

# getSnapshot

[文档首页](../README.md) · [返回本章](README.md)

获取当前只读游戏画面。

```text
engine.getSnapshot(): GameView
```

## 参数

无。

## 返回值与行为

`language` 为当前语言代码，未配置时可缺省。`phase` 为 idle、title、playing 或 ended。`sceneId` 是场景名，`sentenceId` 是执行游标，可能已经指向下一行。`dialog` 为文本段，`stage` 含 showName、GameVar 和 layers。`choice`、`input` 表示待处理请求。还可读 busy、error、auto、fast、performing、textDelay 与 isRead。

## 示例

```js
const view = engine.getSnapshot()
if (view.error) console.error(view.error)
else console.log(view.stage?.showName, view.dialog.join(''))
```

示例中的 `engine` 由 [createEngine](createEngine.md) 创建。
