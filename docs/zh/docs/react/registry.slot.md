---
title: "registry.slot"
description: "取得某个插槽的独立操作接口。"
---

# registry.slot

[文档首页](../README.md) · [返回本章](README.md)

取得某个插槽的独立操作接口。

```text
registry.slot(screen: ScreenId)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `screen` | `ScreenId` | 如 title 或 choose |

## 返回值与行为

首次调用创建插槽，以后复用。slot.register、select、load 分别与注册表同名方法一致，省略首个 screen 参数。

## 示例

```tsx
const slot = registry.slot('choose')
console.log(slot.getSnapshot()?.id)
```

registry 由 [createScreenRegistry](createScreenRegistry.md) 创建。安装预设的示例从空注册表开始。
