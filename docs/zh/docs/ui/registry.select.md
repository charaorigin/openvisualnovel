---
title: "registry.select"
description: "选择后续更新使用的变体。"
---

# registry.select

[文档首页](../README.md) · [返回本章](README.md)

选择后续更新使用的变体。

```text
registry.select(screen, variant)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `screen` | `string` | 插槽名 |
| `variant` | `string` | 变体名 |

## 返回值与行为

返回解析后的 { variant, factory }。不存在的变体先回退到 default，再取首项。整个插槽未注册则抛错。已显示组件需再次 update。

## 示例

```js
const entry = registry.select('save', 'grid-2x5')
console.log(entry.variant)
```

示例中的 registry 已通过 [createRegistry](createRegistry.md) 安装 defaultPreset。
