---
title: "OptionsSingleScroll"
description: "单页设置。"
---

# OptionsSingleScroll

[文档首页](../README.md) · [返回本章](README.md)

单页设置。用于 `options` 插槽，由 `optionalVariants` 提供变体 `single-scroll`。宿主可调用 [updateOptions](../engine/updateOptions.md) 保存新值并重新应用音量。

## 属性 · OptionsProps

组件接收 `model` 和 `actions` 两个属性，返回 React 元素。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model.settings` | `Setting[]` | 每项含 key、label 字符串，min、max、initial 数字及可选 step（默认 1） |
| `model.values` | `Record<string,unknown>` | 按 key 取当前值，缺省使用 initial |
| `model.busy` | `boolean` | 写入时禁用控件 |
| `actions.change` | `(key:string,value:number)=>void` | 提交单项新值 |

## 独立渲染

```tsx
import { OptionsSingleScroll } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <OptionsSingleScroll
    model={{ settings: [{ key: 'volume', label: '音量', min: 0, max: 100, initial: 80 }],
    values: { volume: 55 }, busy: false }}
    actions={{ change: (key, value) => console.log(key, value) }}
  />
}
```

## 交给引擎驱动

在 [GameProvider](GameProvider.md) 使用的 [registry](createScreenRegistry.md) 上执行以下操作，再通过 [ScreenSlot](ScreenSlot.md) 或 [GameScreens](GameScreens.md) 渲染。

```ts
registry.select('options', 'single-scroll')
```

需要先安装 [optionalVariants](optionalVariants.md)。
