---
title: "TextBoxScreen"
description: "默认对白框。"
---

# TextBoxScreen

[文档首页](../README.md) · [返回本章](README.md)

默认对白框。用于 `textbox` 插槽，由 `defaultPreset` 提供变体 `default`。只对最后一段做逐字显示。宿主结算后将 performing 设为 false。

桌面端对白栏居中，占容器宽度的 80%。可在容器上设置 `--ovn-textbox-width` 调整这个比例。视口宽度不超过 `60rem` 或主要输入设备为触屏时，横竖屏都占满容器宽度。文字自动换行，栏高随内容变化。

## 属性 · TextboxProps

组件接收 `model` 和 `actions` 两个属性，返回 React 元素。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model.speaker` | `string` | 说话人，旁白用空串 |
| `model.segments` | `string[]` | 按顺序拼接的对白段 |
| `model.performing` | `boolean` | 是否正在演出 |
| `model.textDelay` | `number` | 每字毫秒数，0 立即显示 |
| `model.blocked` | `boolean` | 禁止点击推进 |
| `model.isRead` | `boolean` | 是否显示已读标记 |
| `actions.advance` | `()=>void` | 点击后通知宿主补全或推进 |

## 独立渲染

```tsx
import { TextBoxScreen } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <TextBoxScreen
    model={{ speaker: '夏', segments: ['看，', '车来了。'], performing: true,
    textDelay: 35, blocked: false, isRead: false }}
    actions={{ advance: () => console.log('推进') }}
  />
}
```

## 交给引擎驱动

在 [GameProvider](GameProvider.md) 使用的 [registry](createScreenRegistry.md) 上执行以下操作，再通过 [ScreenSlot](ScreenSlot.md) 或 [GameScreens](GameScreens.md) 渲染。

```ts
registry.select('textbox', 'default')
```
