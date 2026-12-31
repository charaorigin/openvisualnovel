---
title: "clearQuickSave"
description: "删除当前作品的快存。"
---

# clearQuickSave

[文档首页](../README.md) · [返回本章](README.md)

删除当前作品的快存。

```text
engine.clearQuickSave(): Promise<void>
```

## 参数

无。

## 返回值与行为

移除快存键。普通档、节点和玩家设置保留。删除前由界面向玩家确认。

## 示例

```js
if (window.confirm('删除快速存档？')) await engine.clearQuickSave()
```

使用已启动的 [engine](createEngine.md)。浏览器持久化见 [indexedStorage](indexedStorage.md)。
