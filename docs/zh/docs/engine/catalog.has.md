---
title: "catalog.has"
description: "判断资源是否存在。"
---

# catalog.has

[文档首页](../README.md) · [返回本章](README.md)

判断资源是否存在。

```text
catalog.has(id: string): boolean
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `id` | `string` | 相对于作品根目录的资源 ID，用 / 分隔 |

## 返回值与行为

按完整逻辑路径精确匹配。可用于可选配置和鉴赏素材。

## 示例

```js
const catalog = engine.resources
if (!catalog) throw new Error('需要已挂载的资源目录')
console.log(catalog.has('flowchart.json'))
```

示例使用 [createBrowserResources](createBrowserResources.md) 启动后的 [engine](createEngine.md)。
