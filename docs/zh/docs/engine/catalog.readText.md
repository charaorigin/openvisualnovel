---
title: "catalog.readText"
description: "读取目录中的文本资源。"
---

# catalog.readText

[文档首页](../README.md) · [返回本章](README.md)

读取目录中的文本资源。

```text
catalog.readText(id: string): Promise<string>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `id` | `string` | 相对于作品根目录的资源 ID，用 / 分隔 |

## 返回值与行为

缺少文件会拒绝。场景需要带 scene/ 前缀。

## 示例

```js
const catalog = engine.resources
if (!catalog) throw new Error('需要已挂载的资源目录')
console.log(await catalog.readText('scene/start.txt'))
```

示例使用 [createBrowserResources](createBrowserResources.md) 启动后的 [engine](createEngine.md)。
