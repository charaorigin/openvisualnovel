---
title: "catalog.readJson"
description: "解析目录中的 JSON 文件。"
---

# catalog.readJson

[文档首页](../README.md) · [返回本章](README.md)

解析目录中的 JSON 文件。

```text
catalog.readJson<T = unknown>(id: string): Promise<T>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `id` | `string` | 相对于作品根目录的资源 ID，用 / 分隔 |

## 返回值与行为

缺少文件或 JSON 无效会拒绝。类型参数只用于静态类型，不校验字段。

## 示例

```js
const catalog = engine.resources
if (!catalog) throw new Error('需要已挂载的资源目录')
if (catalog.has('flowchart.json')) console.log(await catalog.readJson('flowchart.json'))
```

示例使用 [createBrowserResources](createBrowserResources.md) 启动后的 [engine](createEngine.md)。
