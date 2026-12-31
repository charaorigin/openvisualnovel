---
title: "slot.load"
description: "异步载入当前插槽的变体。"
---

# slot.load

[文档首页](../README.md) · [返回本章](README.md)

异步载入当前插槽的变体。

```text
slot.load(id, loader, layer?): Promise<boolean>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `id` | `string` | 变体名 |
| `loader` | `()=>Promise<Variant>` | 返回含 component 的对象 |
| `layer?` | `string` | project 或 template，默认 project |

## 返回值与行为

过期请求返回 false，成功返回 true。失败后可 [重试](slot.retry.md)。

## 示例

```tsx
import { createScreenRegistry } from '@charaorigin/openvn-react'
const slot = createScreenRegistry().slot('choose')
await slot.load('cards', async () => ({
  component: (await import('@charaorigin/openvn-react/screens')).CardChoices
}))
```

更多示例见 [registry.slot](registry.slot.md)。
