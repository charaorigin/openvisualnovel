---
title: "LanguageSelector"
description: "语言下拉框。"
---

# LanguageSelector

[文档首页](../README.md) · [返回本章](README.md)

渲染受控的语言下拉框。

```text
LanguageSelector(props: LanguageSelectorProps)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `languages` | `LanguageOption[]` | 列表项含 code 与 label 字符串 |
| `language` | `string` | 当前语言代码 |
| `onChange` | `(code:string)=>void` | 选择后的回调 |
| `label?` | `string` | 无障碍名称，默认 Language |
| `disabled?` | `boolean` | 是否禁用，列表为空时自动禁用 |

## 返回值与行为

菜单按钮使用 `combobox` 角色，展开后可用方向键移动，按 Enter 确认或 Esc 收起。独立使用时由父级更新选中值。通过 [GameScreens](GameScreens.md) 使用时优先调用 options.onLanguageChange，省略则委托 engine.setLanguage。

## 示例

```tsx
import { useState } from 'react'
import { LanguageSelector } from '@charaorigin/openvn-react'
import '@charaorigin/openvn-react/styles.css'

export function LanguageMenu() {
  const [language, setLanguage] = useState('zh-CN')
  return <div className="ovn" style={{ height: 260 }}>
    <LanguageSelector
      languages={[{ code: 'zh-CN', label: '中文' }, { code: 'en', label: 'English' }]}
      language={language} onChange={setLanguage} label="选择语言"
    />
  </div>
}
```

此例只更新选择框，真正切换剧本需配置 [engine.setLanguage](../engine/setLanguage.md)。
