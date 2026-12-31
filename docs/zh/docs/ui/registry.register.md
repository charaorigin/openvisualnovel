---
title: "registry.register"
description: "注册或覆盖一个屏幕工厂。"
---

# registry.register

[文档首页](../README.md) · [返回本章](README.md)

注册或覆盖一个屏幕工厂。

```text
registry.register(screen, variant, factory, options?)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `screen` | `string` | 插槽名 |
| `variant` | `string` | 非空变体名 |
| `factory` | `function` | 接收 root 和 actions，同步或异步返回含 update、destroy 的实例 |
| `options.replace?` | `boolean` | 默认 false，设 true 才能覆盖同名项 |

## 返回值与行为

返回撤销函数，撤销覆盖会恢复仍有效的前一项。

## 示例

```js
import { createChoices } from '@charaorigin/openvn-ui'
const undo = registry.register('choose', 'plain', createChoices)
registry.select('choose', 'plain')
undo()
```

示例中的 registry 已通过 [createRegistry](createRegistry.md) 安装 defaultPreset。
