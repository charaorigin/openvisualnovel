---
title: "registry.install"
description: "Install React screens in bulk."
---

# registry.install

[Docs home](../README.md) · [Back to chapter](README.md)

Install React screens in bulk.

```text
registry.install(preset: Preset)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `preset` | `Preset` | Component map keyed by slot and variant |

## Return value and behavior

Checks for empty names and duplicates, then returns a bulk uninstall function.

## Example

```tsx
import { defaultPreset } from '@charaorigin/openvn-react/screens'
const uninstall = registry.install(defaultPreset)
```

Create registry with [createScreenRegistry](createScreenRegistry.md). Preset installation examples start with an empty registry.
