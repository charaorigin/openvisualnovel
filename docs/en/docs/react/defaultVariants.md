---
title: "defaultVariants"
description: "Inspect fallback variants by slot."
---

# defaultVariants

[Docs home](../README.md) · [Back to chapter](README.md)

Inspect fallback variants by slot.

```text
defaultVariants: Record<ScreenId, string>
```

## Parameters

None.

## Return value and behavior

Read-only mapping. Install the components separately. See [defaultPreset](defaultPreset.md) for defaults.

## Example

```tsx
import { defaultVariants } from '@charaorigin/openvn-react'

console.log(defaultVariants.save) // grid-2x5
```
