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

title 支持 classic、editorial-right，textbox 支持 bare、black、classic，choose 支持 sleek-dark，save 和 load 支持 list-vertical、split-preview，options 支持 single-scroll，extra 支持 split-tabs。 此导出为两级对象，外层键是插槽名，内层键是变体名。

## 示例

```js
import { createScreenRegistry } from '@charaorigin/openvn-react'
import { defaultPreset, optionalVariants } from '@charaorigin/openvn-react/screens'
const registry = createScreenRegistry()
registry.install(defaultPreset)
registry.install(optionalVariants)
registry.select('textbox', 'bare')
```
