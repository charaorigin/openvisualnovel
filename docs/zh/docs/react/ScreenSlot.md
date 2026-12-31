---
title: "ScreenSlot"
description: "按插槽名绑定状态和操作。"
---

# ScreenSlot

[文档首页](../README.md) · [返回本章](README.md)

按插槽名绑定状态和操作。

```text
ScreenSlot(props)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `screen` | `ScreenId` | 插槽名，见 [defaultPreset](defaultPreset.md) |

## 返回值与行为

尚未 ready 或当前阶段无需此屏时返回 null。会从注册表解析组件并填充 model、actions。

## 示例

```tsx
import { ScreenSlot } from '@charaorigin/openvn-react'

<ScreenSlot screen="choose" />
```

放在 [GameProvider](GameProvider.md) 内。若已使用 GameScreens，请避免重复挂载其内部组件。
