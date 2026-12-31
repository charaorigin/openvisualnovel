---
title: "slot.getSnapshot"
description: "读取生效中的屏幕。"
---

# slot.getSnapshot

[文档首页](../README.md) · [返回本章](README.md)

读取生效中的屏幕。

```text
slot.getSnapshot()
```

## 参数

无。

## 返回值与行为

返回包含 id、revision 和 component 的条目。缺少可用变体时为 undefined。

## 示例

```tsx
console.log(slot.getSnapshot()?.revision)
```

示例使用 `const slot = registry.slot("choose")`，见 [registry.slot](registry.slot.md)。
