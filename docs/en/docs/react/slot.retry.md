---
title: "slot.retry"
description: "Retry a failed variant load."
---

# slot.retry

[Docs home](../README.md) · [Back to chapter](README.md)

Retry a failed variant load.

```text
slot.retry()
```

## Parameters

None.

## Return value and behavior

Returns a `Promise<boolean>` for a failed request, otherwise `undefined`.

## Example

```tsx
const retried = await slot.retry()
console.log(retried)
```

This example uses `const slot = registry.slot("choose")`. See [registry.slot](registry.slot.md).
