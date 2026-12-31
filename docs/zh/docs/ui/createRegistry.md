---
title: "createRegistry"
description: "创建隔离的原生组件注册表。"
---

# createRegistry

[文档首页](../README.md) · [返回本章](README.md)

创建隔离的原生组件注册表。

```text
createRegistry(preset = {}): Registry
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `preset?` | `object` | 按插槽名、变体名两级组织的组件工厂表，默认空 |

## 返回值与行为

返回 register、install、select、resolve。每个播放器维护独立选择。

## 示例

```js
import { createRegistry, defaultPreset, optionalVariants } from '@charaorigin/openvn-ui'
const registry = createRegistry(defaultPreset)
registry.install(optionalVariants)
console.log(registry.select('textbox', 'bare').variant)
```
