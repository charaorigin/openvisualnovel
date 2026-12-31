---
title: "slot.destroy"
description: "Permanently unmount a slot."
---

# slot.destroy

[Docs home](../README.md) · [Back to chapter](README.md)

Permanently unmount a slot.

```text
slot.destroy(): void
```

## Parameters

None.

## Return value and behavior

Cancels pending replacements and destroys the current component. Further updates have no effect. To hide temporarily, pass null to [update](slot.update.md).

## Example

```js
slot.destroy()
```

Reuse the choose slot from [mountSlot](mountSlot.md).
