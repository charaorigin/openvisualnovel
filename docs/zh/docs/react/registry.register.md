---
title: "registry.register"
description: "注册 React 屏幕。"
---

# registry.register

[文档首页](../README.md) · [返回本章](README.md)

注册 React 屏幕。

```text
registry.register(screen, id, component, options?)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `screen` | `ScreenId` | 插槽标识 |
| `id` | `string` | 非空变体名 |
| `component` | `ScreenComponent` | 匹配插槽的 React 组件 |
| `options.replace?` | `boolean` | 默认 false，覆盖同名注册需设 true |
| `options.name?` | `string` | 展示名 |
| `options.css?` | `string` | 样式文本 |
| `options.parts?` | `ScreenPart[]` | 可编辑区域元数据 |

## 返回值与行为

返回移除当前注册的函数。替换后移除新项不会恢复被覆盖项。

## 示例

```tsx
import { CardChoices } from '@charaorigin/openvn-react/screens'
const remove = registry.register('choose', 'cards', CardChoices, { name: '车票' })
registry.select('choose', 'cards')
```

registry 由 [createScreenRegistry](createScreenRegistry.md) 创建。安装预设的示例从空注册表开始。
