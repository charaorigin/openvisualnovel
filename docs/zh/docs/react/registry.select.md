---
title: "registry.select"
description: "按优先级切换变体。"
---

# registry.select

[文档首页](../README.md) · [返回本章](README.md)

按优先级切换变体。

```text
registry.select(screen, id?, layer?)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `screen` | `ScreenId` | 插槽名 |
| `id?` | `string` | 省略即清除该层选择 |
| `layer?` | `string` | project（默认）或 template |

## 返回值与行为

无返回值。按 project、template、内置默认名顺序匹配，切换令同层未完成的加载失效。

## 示例

```tsx
registry.select('choose', 'default', 'template')
registry.select('choose', undefined, 'project')
```

registry 由 [createScreenRegistry](createScreenRegistry.md) 创建。安装预设的示例从空注册表开始。
