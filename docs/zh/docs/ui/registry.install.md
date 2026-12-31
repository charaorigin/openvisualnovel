---
title: "registry.install"
description: "批量安装变体。"
---

# registry.install

[文档首页](../README.md) · [返回本章](README.md)

批量安装变体。

```text
registry.install(variants)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `variants` | `object` | 两级映射，内层值是组件工厂 |

## 返回值与行为

无返回值。逐项注册，重复项会抛错。

## 示例

```js
import { optionalVariants } from '@charaorigin/openvn-ui'
registry.install(optionalVariants)
```

示例中的 registry 已通过 [createRegistry](createRegistry.md) 安装 defaultPreset。
