---
title: "minimalPreset"
description: "只安装对白与选择。"
---

# minimalPreset

[文档首页](../README.md) · [返回本章](README.md)

只安装对白与选择。

```text
minimalPreset: Preset
```

## 参数

无。

## 返回值与行为

仅包含 textbox 和 choose 的 default。适合自行处理标题与菜单的宿主。 此导出为两级对象，外层键是插槽名，内层键是变体名。

## 示例

```js
import { createScreenRegistry } from '@charaorigin/openvn-react'
import { minimalPreset } from '@charaorigin/openvn-react/screens'
const registry = createScreenRegistry()
registry.install(minimalPreset)
registry.select('textbox', 'default')
```
