---
title: "slot.has"
description: "检查静态注册项。"
---

# slot.has

[文档首页](../README.md) · [返回本章](README.md)

检查静态注册项。

```text
slot.has(id: string)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `id` | `string` | 当前插槽的变体名 |

## 返回值与行为

返回布尔值。异步加载的动态条目不计入静态注册表。

## 示例

```tsx
console.log(slot.has('default'))
```

示例使用 `const slot = registry.slot("choose")`，见 [registry.slot](registry.slot.md)。
