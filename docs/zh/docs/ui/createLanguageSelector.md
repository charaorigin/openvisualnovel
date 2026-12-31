---
title: "createLanguageSelector"
description: "语言下拉框。"
---

# createLanguageSelector

[文档首页](../README.md) · [返回本章](README.md)

创建毛玻璃语言菜单。点击或用方向键展开，按 Enter 确认，按 Esc 收起。

```text
createLanguageSelector(root, actions): Component
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `root` | `HTMLElement` | 挂载语言菜单的容器 |
| `actions.setLanguage` | `(code:string)=>void` | 选择后通知宿主 |
| `model.languages?` | `LanguageOption[]` | 每项含 code 和 label，默认空数组 |
| `model.language?` | `string` | 当前语言，默认第一项 |
| `model.label?` | `string` | 下拉框无障碍名称 |
| `model.labels?` | `object` | 覆盖默认文字，可设 language 键 |
| `model.disabled?` | `boolean` | 是否禁用，列表为空时自动禁用 |

## 返回值与行为

返回 update(model) 与 destroy()。调用 update 不会触发选择事件。切换剧本时用 [setLanguage](../engine/setLanguage.md) 并按最新快照刷新各组件。

## 示例

```js
import { createLanguageSelector } from '@charaorigin/openvn-ui'
import '@charaorigin/openvn-ui/styles.css'

const languages = [{ code: 'zh-CN', label: '中文' }, { code: 'en', label: 'English' }]
const selector = createLanguageSelector(document.body, {
  setLanguage(language) { selector.update({ language, languages }) }
})
selector.update({ language: 'zh-CN', languages })
```
