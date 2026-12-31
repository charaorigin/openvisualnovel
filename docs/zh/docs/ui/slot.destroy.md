---
title: "slot.destroy"
description: "永久卸载插槽。"
---

# slot.destroy

[文档首页](../README.md) · [返回本章](README.md)

永久卸载插槽。

```text
slot.destroy(): void
```

## 参数

无。

## 返回值与行为

取消待处理的替换并销毁当前组件。后续更新无效。暂时隐藏请传 null 给 [update](slot.update.md)。

## 示例

```js
slot.destroy()
```

沿用 [mountSlot](mountSlot.md) 的 choose 插槽。
