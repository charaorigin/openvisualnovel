---
title: "TitleEditorialRight"
description: "右侧标题菜单。"
---

# TitleEditorialRight

[文档首页](../README.md) · [返回本章](README.md)

右侧标题菜单。用于 `title` 插槽，由 `optionalVariants` 提供变体 `editorial-right`。没有可用存档时禁用继续按钮。

## 属性 · TitleProps

组件接收 `model` 和 `actions` 两个属性，返回 React 元素。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model.title` | `string` | 作品名 |
| `model.canContinue` | `boolean` | 是否允许继续游戏 |
| `actions.start` | `()=>void` | 开始新游戏 |
| `actions.resume` | `()=>void` | 载入最近的普通存档 |
| `model.panels` | `Panel[]` | 可打开的面板名，支持 save、load、options、backlog、flowchart、extra |
| `actions.open` | `(panel:Panel)=>void` | 打开指定面板 |

## 独立渲染

```tsx
import { TitleEditorialRight } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <TitleEditorialRight
    model={{ title: '末班车', canContinue: false, panels: ['load', 'options'] }}
    actions={{ start: () => console.log('开始'), resume: () => console.log('继续'), open: console.log }}
  />
}
```

## 交给引擎驱动

在 [GameProvider](GameProvider.md) 使用的 [registry](createScreenRegistry.md) 上执行以下操作，再通过 [ScreenSlot](ScreenSlot.md) 或 [GameScreens](GameScreens.md) 渲染。

```ts
registry.select('title', 'editorial-right')
```

需要先安装 [optionalVariants](optionalVariants.md)。
