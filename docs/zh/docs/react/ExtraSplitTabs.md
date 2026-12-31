---
title: "ExtraSplitTabs"
description: "按 CG 与 BGM 分类鉴赏。"
---

# ExtraSplitTabs

[文档首页](../README.md) · [返回本章](README.md)

按 CG 与 BGM 分类鉴赏。用于 `extra` 插槽，由 `optionalVariants` 提供变体 `split-tabs`。锁定项禁用。预览资源由宿主管理，关闭面板时释放 URL。

## 属性 · ExtraProps

组件接收 `model` 和 `actions` 两个属性，返回 React 元素。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model` | `Artwork[]` | 每项含 kind（cg 或 bgm）、name、url、series 和可选布尔 locked |
| `actions.preview` | `(item:Artwork)=>void` | 加载所选资源并预览 |
| `actions.stop` | `()=>void` | 停止预览并释放资源 |

## 独立渲染

```tsx
import { ExtraSplitTabs } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <ExtraSplitTabs
    model={[{ kind: 'cg', name: '暮色', url: 'pier.webp', series: '车站', locked: false }]}
    actions={{ preview: item => console.log(item.url), stop: () => console.log('停止') }}
  />
}
```

## 交给引擎驱动

在 [GameProvider](GameProvider.md) 使用的 [registry](createScreenRegistry.md) 上执行以下操作，再通过 [ScreenSlot](ScreenSlot.md) 或 [GameScreens](GameScreens.md) 渲染。

```ts
registry.select('extra', 'split-tabs')
```

需要先安装 [optionalVariants](optionalVariants.md)。
