---
title: "ChooseSleekDark"
description: "深色选项。"
---

# ChooseSleekDark

[文档首页](../README.md) · [返回本章](README.md)

深色选项。用于 `choose` 插槽，由 `optionalVariants` 提供变体 `sleek-dark`。禁用项不可点。接入引擎时使用 [engine.choose](../engine/choose.md)，每次读档后更新请求。

## 属性 · ChoiceProps

组件接收 `model` 和 `actions` 两个属性，返回 React 元素。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model.requestId` | `string` | 本次请求标识 |
| `model.label` | `string` | 选择提示 |
| `model.options` | `ChoiceOption[]` | 每项含 id、text 两个字符串与 disabled 布尔值 |
| `actions.choose` | `(requestId,id)=>boolean` | 按两个字符串标识提交，返回是否接受 |

## 独立渲染

```tsx
import { ChooseSleekDark } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <ChooseSleekDark
    model={{ requestId: 'q1', label: '去哪儿？', options: [
    { id: '1', text: '进站', disabled: false },
    { id: '2', text: '上车', disabled: true }
  ] }}
    actions={{ choose: (requestId, id) => { console.log(requestId, id); return true } }}
  />
}
```

## 交给引擎驱动

在 [GameProvider](GameProvider.md) 使用的 [registry](createScreenRegistry.md) 上执行以下操作，再通过 [ScreenSlot](ScreenSlot.md) 或 [GameScreens](GameScreens.md) 渲染。

```ts
registry.select('choose', 'sleek-dark')
```

需要先安装 [optionalVariants](optionalVariants.md)。
