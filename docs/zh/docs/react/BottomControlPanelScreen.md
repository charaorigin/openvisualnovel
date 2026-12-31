---
title: "BottomControlPanelScreen"
description: "底部控制栏。"
---

# BottomControlPanelScreen

[文档首页](../README.md) · [返回本章](README.md)

底部控制栏。用于 `bottomControlPanel` 插槽，由 `defaultPreset` 提供变体 `default`。操作菜单和设置位于右上角。提供 `previous` 或 `advance` 回调后，横屏时两个箭头并排显示在左下角，竖屏时分列底部两侧。操作后应用引擎最新快照，以反映自动与快进互斥。

## 属性 · ControlsProps

组件接收 `model` 和 `actions` 两个属性，返回 React 元素。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model.auto` | `boolean` | 自动播放状态 |
| `model.fast` | `boolean` | 快进状态 |
| `model.canPrevious?` | `boolean` | 是否可以回退，默认关闭 |
| `model.canAdvance?` | `boolean` | 是否可以前进，等待选择时设为 false |
| `actions.previous?` | `()=>void` | 回到上一句 |
| `actions.advance?` | `()=>void` | 补全对白或前进 |
| `actions.setAuto` | `(enabled:boolean)=>void` | 切换自动 |
| `actions.setFast` | `(enabled:boolean)=>void` | 切换快进 |
| `actions.quickSave` | `()=>void` | 写入快存 |
| `actions.quickLoad` | `()=>void` | 读取快存 |
| `model.panels` | `Panel[]` | 可打开的面板名，支持 save、load、options、backlog、flowchart、extra |
| `actions.open` | `(panel:Panel)=>void` | 打开指定面板 |

## 独立渲染

```tsx
import { BottomControlPanelScreen } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <div className="ovn" style={{ height: 360, display: 'grid', alignItems: 'end' }}>
    <BottomControlPanelScreen
      model={{ auto: false, fast: false, canPrevious: true, panels: ['save', 'load', 'options'] }}
      actions={{
        open: console.log, setAuto: console.log, setFast: console.log,
        previous: () => console.log('上一句'), advance: () => console.log('下一句'),
        quickSave: () => console.log('快存'), quickLoad: () => console.log('快读'),
      }}
    />
  </div>
}
```

## 交给引擎驱动

在 [GameProvider](GameProvider.md) 使用的 [registry](createScreenRegistry.md) 上执行以下操作，再通过 [ScreenSlot](ScreenSlot.md) 或 [GameScreens](GameScreens.md) 渲染。

```ts
registry.select('bottomControlPanel', 'default')
```
