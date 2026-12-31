---
title: "GlobalDialogScreen"
description: "确认对话框。"
---

# GlobalDialogScreen

[文档首页](../README.md) · [返回本章](README.md)

确认对话框。用于 `globalDialog` 插槽，由 `defaultPreset` 提供变体 `default`。宿主收到回调后关闭对话框。需要文本输入请用输入组件。

## 属性 · DialogProps

组件接收 `model` 和 `actions` 两个属性，返回 React 元素。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model.title` | `string` | 提示正文 |
| `model.confirmText?` | `string` | 确认按钮文案，默认确认 |
| `model.cancelText?` | `string` | 取消按钮文案，默认取消 |
| `actions.confirm` | `()=>void` | 确认操作 |
| `actions.cancel` | `()=>void` | 取消操作 |

## 独立渲染

```tsx
import { GlobalDialogScreen } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <GlobalDialogScreen
    model={{ title: '重新开始？', confirmText: '重新开始', cancelText: '留下' }}
    actions={{ confirm: () => console.log('确认'), cancel: () => console.log('取消') }}
  />
}
```

## 交给引擎驱动

在 [GameProvider](GameProvider.md) 使用的 [registry](createScreenRegistry.md) 上执行以下操作，再通过 [ScreenSlot](ScreenSlot.md) 或 [GameScreens](GameScreens.md) 渲染。

```ts
registry.select('globalDialog', 'default')
```
