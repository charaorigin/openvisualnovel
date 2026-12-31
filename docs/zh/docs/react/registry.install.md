---
title: "registry.install"
description: "批量安装 React 屏幕。"
---

# registry.install

[文档首页](../README.md) · [返回本章](README.md)

批量安装 React 屏幕。

```text
registry.install(preset: Preset)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `preset` | `Preset` | 以插槽和变体名为键的组件表 |

## 返回值与行为

先检查空名和重复项，成功后返回批量卸载函数。

## 示例

```tsx
import { defaultPreset } from '@charaorigin/openvn-react/screens'
const uninstall = registry.install(defaultPreset)
```

registry 由 [createScreenRegistry](createScreenRegistry.md) 创建。安装预设的示例从空注册表开始。
