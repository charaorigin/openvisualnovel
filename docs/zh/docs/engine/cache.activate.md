---
title: "cache.activate"
description: "记录作品当前资源版本。"
---

# cache.activate

[文档首页](../README.md) · [返回本章](README.md)

记录作品当前资源版本。

```text
cache.activate(manifest, keys, task): Promise<void>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `manifest` | `Manifest` | 规范化清单 |
| `keys` | `string[]` | 对应清单内全部分包的缓存键 |
| `task` | `BootTask` | 当前启动任务 |

## 返回值与行为

按 gameId 写入 release 和 keys。由 MountedCatalog.activate() 调用。

## 示例

```js
const instrumented = {
  ...cache,
  async activate(manifest, keys, task) {
    await cache.activate(manifest, keys, task)
    console.log(manifest.release)
  }
}
```

示例中的 cache 来自 [indexedPackCache](indexedPackCache.md)，各参数由 [createPackSource](createPackSource.md) 提供。
