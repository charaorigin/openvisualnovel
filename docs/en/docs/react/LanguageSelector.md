---
title: "LanguageSelector"
description: "Language selector."
---

# LanguageSelector

[Docs home](../README.md) · [Back to chapter](README.md)

Render a controlled language selector.

```text
LanguageSelector(props: LanguageSelectorProps)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `languages` | `LanguageOption[]` | Entries with code and label strings |
| `language` | `string` | Current language code |
| `onChange` | `(code:string)=>void` | Selection callback |
| `label?` | `string` | Accessible name, defaults to Language |
| `disabled?` | `boolean` | Disable the selector. An empty list disables it automatically |

## Return value and behavior

The menu button has the `combobox` role. When open, move with arrow keys, press Enter to select or Esc to close. In standalone use, the parent updates the selection. [GameScreens](GameScreens.md) calls options.onLanguageChange when provided and otherwise delegates to engine.setLanguage.

## Example

```tsx
import { useState } from 'react'
import { LanguageSelector } from '@charaorigin/openvn-react'
import '@charaorigin/openvn-react/styles.css'

export function LanguageMenu() {
  const [language, setLanguage] = useState('zh-CN')
  return <div className="ovn" style={{ height: 260 }}>
    <LanguageSelector
      languages={[{ code: 'zh-CN', label: 'Chinese' }, { code: 'en', label: 'English' }]}
      language={language} onChange={setLanguage} label="Select language"
    />
  </div>
}
```

This example updates only the selector. Configure [engine.setLanguage](../engine/setLanguage.md) to switch scripts.
