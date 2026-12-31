---
title: "optionalVariants"
description: "安装可选外观。"
---

# optionalVariants

[文档首页](../README.md) · [返回本章](README.md)

安装可选外观。

```text
optionalVariants: Preset
```

## 参数

无。

## 返回值与行为

title 支持 classic、editorial-right，textbox 支持 bare、black、classic，choose 支持 sleek-dark，save 和 load 支持 list-vertical、split-preview，options 支持 single-scroll，extra 支持 split-tabs。这些变体复用工厂，通过 data-variant 切换布局。 此导出为两级对象，外层键是插槽名，内层键是变体名。

## 示例

```js
import { createRegistry } from '@charaorigin/openvn-ui'
import { defaultPreset, optionalVariants } from '@charaorigin/openvn-ui/screens'
const registry = createRegistry()
registry.install(defaultPreset)
registry.install(optionalVariants)
registry.select('textbox', 'bare')
```
