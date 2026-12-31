---
title: "controller.selectSlot"
description: "Select a slot on the current page."
---

# controller.selectSlot

[Docs home](../README.md) · [Back to chapter](README.md)

Select a slot on the current page.

```text
controller.selectSlot(slot)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `slot` | `number` | Absolute zero-based slot |

## Return value and behavior

Returns a Promise for the operation and refresh. Ignores busy, off-page, destroyed and empty load requests.

## Example

```js
await controller.selectPage(2)
await controller.selectSlot(10)
```

Reuse the instances inside the [createSaveController](createSaveController.md) example.
