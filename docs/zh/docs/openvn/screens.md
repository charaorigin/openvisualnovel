---
title: "更换默认屏幕或编写作者组件"
description: "修改默认界面外观，并创建使用 React 的车票选项组件。"
---

# 更换默认屏幕或编写作者组件

[文档首页](../README.md) · [返回本章](README.md)

## 选择已有外观

打开 `public/game/template/template.json`，只修改 screens 中对应字段。例如将 choose 改为 sleek-dark，textbox 改为 bare。保留其他配置。

```json
{
  "screens": {
    "choose": "sleek-dark",
    "textbox": "bare"
  }
}
```

完整选项见 [默认预设](../react/defaultPreset.md) 和 [可选变体](../react/optionalVariants.md)。只改样式可以直接编辑 `public/game/userStyleSheet.css`。

## 新建车票式选项

在 `public/game/template/screens/choose/ticket/` 内创建以下两个文件。目录和元数据的 screen、variantId 必须一致。

### openvn-screen.json

```json
{
  "screen": "choose",
  "variantId": "ticket",
  "name": "车票",
  "version": "1.0.0",
  "api": "react",
  "entry": "index.js",
  "parts": []
}
```

### index.js

```js
const { createElement: h } = globalThis.__OPENVN_UI_SDK__.react

export default function Ticket({ model, actions }) {
  return h('div', { className: 'ovn-choices', 'aria-label': model.label },
    model.options.map(item => h('button', {
      key: item.id,
      type: 'button',
      disabled: item.disabled,
      onClick: () => actions.choose(model.requestId, item.id)
    }, '车票 ' + item.id + ' · ' + item.text))
  )
}
```

把 template.json 中的 `screens.choose` 设为 `ticket`，保存并重新进入游戏。码头回信的两个选项应出现“车票”前缀。恢复时先改回 default。

`api: "react"` 让组件直接获得 [ChoiceProps](../react/ChooseScreen.md)。可选 style 指向同目录 CSS 或 SCSS。入口使用浏览器可运行的 ESM，依赖通过宿主 SDK 或预先打包提供。加载器会执行作者代码，只安装可信来源的组件。
