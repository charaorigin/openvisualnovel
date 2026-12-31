---
title: "slot.fallback"
description: "读取内置默认名对应的条目。"
---

# slot.fallback

[文档首页](../README.md) · [返回本章](README.md)

读取内置默认名对应的条目。

```text
slot.fallback()
```

## 参数

无。

## 返回值与行为

返回默认条目，未注册时为 undefined。不会更改当前选择。

## 示例

```tsx
console.log(slot.fallback()?.id)
```

示例使用 `const slot = registry.slot("choose")`，见 [registry.slot](registry.slot.md)。
