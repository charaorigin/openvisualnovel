---
title: "slot.retry"
description: "重试失败的变体加载。"
---

# slot.retry

[文档首页](../README.md) · [返回本章](README.md)

重试失败的变体加载。

```text
slot.retry()
```

## 参数

无。

## 返回值与行为

若有失败请求，返回 Promise<boolean>。没有可重试请求时返回 undefined。

## 示例

```tsx
const retried = await slot.retry()
console.log(retried)
```

示例使用 `const slot = registry.slot("choose")`，见 [registry.slot](registry.slot.md)。
