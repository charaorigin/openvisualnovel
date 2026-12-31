---
title: "defaultVariants"
description: "查看每个插槽的回退变体。"
---

# defaultVariants

[文档首页](../README.md) · [返回本章](README.md)

查看每个插槽的回退变体。

```text
defaultVariants: Record<ScreenId, string>
```

## 参数

无。

## 返回值与行为

只读映射，实际组件还需安装。默认值见 [defaultPreset](defaultPreset.md)。

## 示例

```tsx
import { defaultVariants } from '@charaorigin/openvn-react'

console.log(defaultVariants.save) // grid-2x5
```
