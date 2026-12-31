---
title: "createInputDialog"
description: "Show text input with synchronous validation."
---

# createInputDialog

[Docs home](../README.md) · [Back to chapter](README.md)

Show text input with synchronous validation.

```text
createInputDialog(root, actions): Component
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `request.language?` | `string` | Built-in labels use English for en and en-* and Chinese otherwise |
| `request.labels?` | `Record<string,string>` | Override individual built-in labels |
| `root` | `HTMLElement` | Container attached to the document |
| `actions.submitInput` | `(requestId,value)=>boolean` | Accept two strings. Return false to reject |
| `request.requestId` | `string` | Unique request ID |
| `request.title` | `string` | Question text |
| `request.defaultValue?` | `string` | Initial content, empty by default |
| `request.buttonText` | `string` | Submit button label |
| `request.ruleText?` | `string` | Validation failure message, defaults to an invalid input warning |

## Return value and behavior

Returns update(request) and destroy(). The same requestId preserves input. The host closes the dialog after success. Enter is ignored during IME composition.

## Example

```js
import { createInputDialog } from '@charaorigin/openvn-ui'
const dialog = createInputDialog(document.body, {
  submitInput(id, value) {
    if (!value.trim()) return false
    console.log(id, value)
    dialog.destroy()
    return true
  }
})
dialog.update({ requestId: 'name', title: 'What should I call you?', buttonText: 'OK',
  defaultValue: '', ruleText: 'Enter a name' })
```
