---
title: "slot.select"
description: "选择当前插槽的变体。"
---

# slot.select

[文档首页](../README.md) · [返回本章](README.md)

选择当前插槽的变体。

```text
slot.select(id?, layer?): void
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `id?` | `string` | 变体名，省略时清除选择 |
| `layer?` | `string` | project 或 template，默认 project |

## 返回值与行为

切换后订阅者会收到生效条目变更通知。优先级见 [registry.select](registry.select.md)。

## 示例

```tsx
import { createScreenRegistry } from '@charaorigin/openvn-react'
const slot = createScreenRegistry().slot('choose')
slot.select('default')
```

更多示例见 [registry.slot](registry.slot.md)。
