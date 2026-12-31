---
title: "createBottomControlPanel · 底部控制栏"
description: "底部控制栏。"
---

# createBottomControlPanel · 底部控制栏

[文档首页](../README.md) · [返回本章](README.md)

在 `bottomControlPanel` 插槽显示底部控制栏。操作菜单和设置位于右上角。提供 `previous` 或 `advance` 回调后，横屏时两个箭头并排显示在左下角，竖屏时分列底部两侧。操作后应用引擎最新快照，以反映自动与快进互斥。

## createBottomControlPanel(root, actions)

`root` 是接收子节点的 HTMLElement。`actions` 提供下表回调，`model` 传给返回实例的 `update(model)`。`?` 表示可选。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model.language?` | `string` | 内置标签语言，en 和 en-* 使用英文，其他值使用中文 |
| `model.labels?` | `Record<string,string>` | 覆盖内置标签中的个别文字 |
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

返回 `{ update, destroy }`。状态变化时传入新模型，卸载时调用 `destroy()` 释放组件持有的节点和监听器。

## 示例

```js
import { createBottomControlPanel } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
root.style.cssText = 'position:relative;height:360px;display:grid;align-items:end'
const view = createBottomControlPanel(root, {
  open: console.log, setAuto: console.log, setFast: console.log,
  previous: () => console.log('上一句'), advance: () => console.log('下一句'),
  quickSave: () => console.log('快存'), quickLoad: () => console.log('快读'),
})
view.update({ auto: false, fast: false, canPrevious: true, panels: ['save', 'load', 'options'] })
// 离开界面时调用 view.destroy()
```

需要运行时切换样式时使用 [mountSlot](mountSlot.md) 和 [预设](defaultPreset.md)。
