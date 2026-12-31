---
title: "createLanguageSelector"
description: "Language selector."
---

# createLanguageSelector

[Docs home](../README.md) · [Back to chapter](README.md)

Create a frosted-glass language menu. Click or use arrow keys to open, Enter to select and Esc to close.

```text
createLanguageSelector(root, actions): Component
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `root` | `HTMLElement` | Language menu container |
| `actions.setLanguage` | `(code:string)=>void` | Notify the host on selection |
| `model.languages?` | `LanguageOption[]` | Entries with code and label, defaults to an empty array |
| `model.language?` | `string` | Current language, defaults to the first entry |
| `model.label?` | `string` | Accessible selector name |
| `model.labels?` | `object` | Override default text with the language key |
| `model.disabled?` | `boolean` | Disable the selector. An empty list disables it automatically |

## Return value and behavior

Returns update(model) and destroy(). Updating the model does not trigger selection events. Switch scripts with [setLanguage](../engine/setLanguage.md) and refresh components from the latest snapshot.

## Example

```js
import { createLanguageSelector } from '@charaorigin/openvn-ui'
import '@charaorigin/openvn-ui/styles.css'

const languages = [{ code: 'zh-CN', label: 'Chinese' }, { code: 'en', label: 'English' }]
const selector = createLanguageSelector(document.body, {
  setLanguage(language) { selector.update({ language, languages }) }
})
selector.update({ language: 'zh-CN', languages })
```
