---
title: "task.assertCurrent"
description: "检查启动任务是否仍有效。"
---

# task.assertCurrent

[文档首页](../README.md) · [返回本章](README.md)

检查启动任务是否仍有效。

```text
task.assertCurrent(): void
```

## 参数

无。

## 返回值与行为

已取消、已销毁或被新任务取代时抛错。建议在每次异步读取后、修改共享状态前调用。

## 示例

```js
const text = await catalog.readText('config.txt')
task.assertCurrent()
console.log(text)
```

示例位于 [createEngine](createEngine.md) 的 prepareTitle(catalog, task) 或自定义启动驱动内。
