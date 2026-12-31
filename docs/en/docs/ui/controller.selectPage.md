---
title: "controller.selectPage"
description: "Request a page."
---

# controller.selectPage

[Docs home](../README.md) · [Back to chapter](README.md)

Request a page.

```text
controller.selectPage(page)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `page` | `number` | One-based safe integer |

## Return value and behavior

Returns a refresh Promise or undefined for invalid pages or a destroyed controller.

## Example

```js
await controller.selectPage(2)
```

Reuse the instances inside the [createSaveController](createSaveController.md) example.
