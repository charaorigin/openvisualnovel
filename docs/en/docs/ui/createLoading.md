---
title: "createLoading"
description: "Show download progress and retry controls."
---

# createLoading

[Docs home](../README.md) · [Back to chapter](README.md)

Show download progress and retry controls.

```text
createLoading(root, actions): Component
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `root` | `HTMLElement` | Mount container |
| `actions.retry` | `()=>void` | Retry startup |
| `actions.cancel` | `()=>void` | Cancel startup |
| `model.phase` | `string` | Hide on ready. Show failure on error or cancelled |
| `model.message` | `string` | Status text |
| `model.completed?` | `number` | Completed amount, default 0 |
| `model.total?` | `number` | Positive total, otherwise show indeterminate progress |
| `model.canRetry` | `boolean` | Allow retry after failure |
| `model.canCancel` | `boolean` | Allow cancellation during loading |
| `model.retryLabel` | `string` | Retry button text |
| `model.cancelLabel` | `string` | Cancel button text |

## Return value and behavior

Returns update(model) and destroy(). Refresh via a [startup subscription](../engine/bootState.subscribe.md).

## Example

```js
import { createLoading } from '@charaorigin/openvn-ui'
const view = createLoading(document.body, {
  retry: () => console.log('Retry'), cancel: () => view.destroy()
})
view.update({ phase: 'download', message: 'Downloading', completed: 7, total: 10,
  canRetry: false, canCancel: true, retryLabel: 'Retry', cancelLabel: 'Cancel' })
```
