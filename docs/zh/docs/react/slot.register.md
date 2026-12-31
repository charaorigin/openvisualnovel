---
title: "slot.register"
description: "向当前插槽注册组件。"
---

# slot.register

[文档首页](../README.md) · [返回本章](README.md)

向当前插槽注册组件。

```text
slot.register(id, component, options?)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `id` | `string` | 变体名 |
| `component` | `ScreenComponent` | 匹配当前插槽的组件 |
| `options?` | `Registration` | 可含 replace、css、name、parts |

## 返回值与行为

返回注销函数。与 [registry.register](registry.register.md) 共享注册记录。

## 示例

```tsx
import { createScreenRegistry } from '@charaorigin/openvn-react'
const slot = createScreenRegistry().slot('choose')
import { CardChoices } from '@charaorigin/openvn-react/screens'
const unregister = slot.register('cards', CardChoices)
```

更多示例见 [registry.slot](registry.slot.md)。
