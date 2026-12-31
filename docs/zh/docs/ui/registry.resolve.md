---
title: "registry.resolve"
description: "查询工厂且不修改选择。"
---

# registry.resolve

[文档首页](../README.md) · [返回本章](README.md)

查询工厂且不修改选择。

```text
registry.resolve(screen, variant?)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `screen` | `string` | 插槽名 |
| `variant?` | `string` | 省略时使用当前选择 |

## 返回值与行为

返回 { variant, factory }。回退行为与 [select](registry.select.md) 相同。

## 示例

```js
const { factory } = registry.resolve('backlog')
const view = await factory(document.body, { rewind: console.log })
view.update([{ speaker: '夏', text: '出发！' }])
```

示例中的 registry 已通过 [createRegistry](createRegistry.md) 安装 defaultPreset。
