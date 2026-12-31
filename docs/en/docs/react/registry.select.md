---
title: "registry.select"
description: "Switch variants by priority."
---

# registry.select

[Docs home](../README.md) · [Back to chapter](README.md)

Switch variants by priority.

```text
registry.select(screen, id?, layer?)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `screen` | `ScreenId` | Slot name |
| `id?` | `string` | Omit to clear selection at this layer |
| `layer?` | `string` | project (default) or template |

## Return value and behavior

Returns void. Resolves project, template and built-in default in order. Switching invalidates pending loads in the same layer.

## Example

```tsx
registry.select('choose', 'default', 'template')
registry.select('choose', undefined, 'project')
```

Create registry with [createScreenRegistry](createScreenRegistry.md). Preset installation examples start with an empty registry.
