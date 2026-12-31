---
title: "slot.getSnapshot"
description: "Read the active screen."
---

# slot.getSnapshot

[Docs home](../README.md) · [Back to chapter](README.md)

Read the active screen.

```text
slot.getSnapshot()
```

## Parameters

None.

## Return value and behavior

Returns an entry with id, revision and component, or undefined if no variant is available.

## Example

```tsx
console.log(slot.getSnapshot()?.revision)
```

This example uses `const slot = registry.slot("choose")`. See [registry.slot](registry.slot.md).
