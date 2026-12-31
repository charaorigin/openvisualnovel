---
title: "catalog.dispose"
description: "释放自行挂载的目录。"
---

# catalog.dispose

[文档首页](../README.md) · [返回本章](README.md)

释放自行挂载的目录。

```text
catalog.dispose(): void
```

## 参数

无。

## 返回值与行为

释放所有未归还的 URL，清空资源索引。自行挂载时负责清理，交给引擎管理的目录由 engine.dispose() 释放。

## 示例

```js
const mounted = await source.mount(task)
try { console.log(mounted.has('config.txt')) }
finally { mounted.dispose() }
```

参照 [createPackSource](createPackSource.md) 创建 source。task 为当前启动任务，catalog 为已挂载的资源目录。
