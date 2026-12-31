---
title: "clearSaves"
description: "删除当前作品的全部普通档位。"
---

# clearSaves

[文档首页](../README.md) · [返回本章](README.md)

删除当前作品的全部普通档位。

```text
engine.clearSaves(): Promise<void>
```

## 参数

无。

## 返回值与行为

只移除当前 gameKey 下的数字档位。快存、流程图和玩家数据保留。操作无法撤销。

## 示例

```js
if (window.confirm('删除所有普通存档？')) await engine.clearSaves()
```

使用已启动的 [engine](createEngine.md)。浏览器持久化见 [indexedStorage](indexedStorage.md)。
