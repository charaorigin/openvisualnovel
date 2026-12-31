---
title: "createScreenRegistry"
description: "创建 React 屏幕注册表。"
---

# createScreenRegistry

[文档首页](../README.md) · [返回本章](README.md)

创建 React 屏幕注册表。

```text
createScreenRegistry(): ScreenRegistry
```

## 参数

无。

## 返回值与行为

初始为空。支持安装预设、注册单项、按层选择、异步加载以及监听指定插槽。

## 示例

```tsx
import { createScreenRegistry } from '@charaorigin/openvn-react'

import { defaultPreset, optionalVariants } from '@charaorigin/openvn-react/screens'
const registry = createScreenRegistry()
registry.install(defaultPreset)
registry.install(optionalVariants)
registry.select('choose', 'sleek-dark')
```
