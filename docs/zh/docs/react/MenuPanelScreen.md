---
title: "MenuPanelScreen"
description: "菜单导航。"
---

# MenuPanelScreen

[文档首页](../README.md) · [返回本章](README.md)

菜单导航。用于 `menuPanel` 插槽，由 `defaultPreset` 提供变体 `default`。导航只负责切换，内容由相应插槽显示。

## 属性 · MenuProps

组件接收 `model` 和 `actions` 两个属性，返回 React 元素。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model.active` | `Panel` | 当前面板 |
| `actions.close` | `()=>void` | 关闭菜单 |
| `model.panels` | `Panel[]` | 可打开的面板名，支持 save、load、options、backlog、flowchart、extra |
| `actions.open` | `(panel:Panel)=>void` | 打开指定面板 |

## 独立渲染

```tsx
import { MenuPanelScreen } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <MenuPanelScreen
    model={{ active: 'load', panels: ['load', 'options'] }}
    actions={{ open: console.log, close: () => console.log('关闭') }}
  />
}
```

## 交给引擎驱动

在 [GameProvider](GameProvider.md) 使用的 [registry](createScreenRegistry.md) 上执行以下操作，再通过 [ScreenSlot](ScreenSlot.md) 或 [GameScreens](GameScreens.md) 渲染。

```ts
registry.select('menuPanel', 'default')
```
