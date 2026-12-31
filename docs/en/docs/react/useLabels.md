---
title: "useLabels"
description: "Read localized labels."
---

# useLabels

[Docs home](../README.md) · [Back to chapter](README.md)

Read localized labels.

```text
useLabels()
```

## Parameters

None.

## Return value and behavior

Returns label(key). Calls options.translate(key, language) first or selects English or Chinese based on language. Defaults to Chinese without a Provider.

## Example

```tsx
import { useLabels } from '@charaorigin/openvn-react'

export function Status() {
  const label = useLabels()
  return <strong>{label('start')}</strong>
}
```

Call at the top level of a function component. Session hooks require [GameProvider](GameProvider.md).
