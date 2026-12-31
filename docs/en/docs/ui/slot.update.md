---
title: "slot.update"
description: "Update, switch or temporarily clear a slot."
---

# slot.update

[Docs home](../README.md) · [Back to chapter](README.md)

Update, switch or temporarily clear a slot.

```text
slot.update(model, variant?): Promise<void>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `model` | `object\|Array\|null` | Target screen data. Pass null to unmount the current content |
| `variant?` | `string` | Variant for this update only |

## Return value and behavior

Skips updates when factory and model reference are unchanged. Failed switches reject and keep the previous screen. Choices and confirmation dialogs try to restore focus on unmount.

## Example

```js
await slot.update({ requestId: 'q2', label: 'Route', options: [
  { id: '2', text: 'Leave', disabled: false }
] }, 'default')
await slot.update(null)
```

Reuse the choose slot from [mountSlot](mountSlot.md).
