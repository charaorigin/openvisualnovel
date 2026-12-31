---
title: "registry.load"
description: "异步加载屏幕和样式。"
---

# registry.load

[文档首页](../README.md) · [返回本章](README.md)

异步加载屏幕和样式。

```text
registry.load(screen, id, loader, layer?): Promise<boolean>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `screen` | `ScreenId` | 插槽名 |
| `id` | `string` | 变体名 |
| `loader` | `()=>Promise<Variant>` | 返回 component，可含 css、name 和 parts |
| `layer?` | `string` | 默认 project，可用 template |

## 返回值与行为

成功返回 true，被新请求替代时返回 false。失败保留原界面并拒绝，可用 [slot.retry](slot.retry.md)。

## 示例

```tsx
await registry.load('choose', 'cards', async () => {
  const { CardChoices } = await import('@charaorigin/openvn-react/screens')
  return { component: CardChoices }
})
```

registry 由 [createScreenRegistry](createScreenRegistry.md) 创建。安装预设的示例从空注册表开始。
