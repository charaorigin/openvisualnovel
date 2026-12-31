---
title: "controller.destroy"
description: "Stop controller updates."
---

# controller.destroy

[Docs home](../README.md) · [Back to chapter](README.md)

Stop controller updates.

```text
controller.destroy()
```

## Parameters

None.

## Return value and behavior

Returns void. Invalidates pending refreshes. The host still needs to destroy the UI.

## Example

```js
controller.destroy()
grid.destroy()
```

Reuse the instances inside the [createSaveController](createSaveController.md) example.
