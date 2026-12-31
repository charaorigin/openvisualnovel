---
title: "createScreenRegistry"
description: "Create a React screen registry."
---

# createScreenRegistry

[Docs home](../README.md) · [Back to chapter](README.md)

Create a React screen registry.

```text
createScreenRegistry(): ScreenRegistry
```

## Parameters

None.

## Return value and behavior

Starts empty. Supports presets, individual registrations, layered selection, asynchronous loading and per-slot subscriptions.

## Example

```tsx
import { createScreenRegistry } from '@charaorigin/openvn-react'

import { defaultPreset, optionalVariants } from '@charaorigin/openvn-react/screens'
const registry = createScreenRegistry()
registry.install(defaultPreset)
registry.install(optionalVariants)
registry.select('choose', 'sleek-dark')
```
