---
title: "defaultPreset"
description: "安装默认屏幕。"
---

# defaultPreset

[文档首页](../README.md) · [返回本章](README.md)

安装默认屏幕。

```text
defaultPreset: Preset
```

## 参数

无。

## 返回值与行为

覆盖 title、textbox、choose、save、load、options、backlog、flowchart、extra、menuPanel、bottomControlPanel、globalDialog。存读档选 grid-2x5，设置选 tabbed-classic，鉴赏选 gallery-classic，其余为 default。 此导出为两级对象，外层键是插槽名，内层键是变体名。

## 示例

```js
import { createScreenRegistry } from '@charaorigin/openvn-react'
import { defaultPreset } from '@charaorigin/openvn-react/screens'
const registry = createScreenRegistry()
registry.install(defaultPreset)
registry.select('textbox', 'default')
```
