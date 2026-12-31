---
title: "slot.subscribe"
description: "监听当前条目变化。"
---

# slot.subscribe

[文档首页](../README.md) · [返回本章](README.md)

监听当前条目变化。

```text
slot.subscribe(listener: () => void)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `listener` | `()=>void` | 重新读取快照的回调 |

## 返回值与行为

返回退订函数。仅在生效条目改变时触发。

## 示例

```tsx
const off = slot.subscribe(() => console.log(slot.getSnapshot()?.id))
slot.select('default')
off()
```

示例使用 `const slot = registry.slot("choose")`，见 [registry.slot](registry.slot.md)。
