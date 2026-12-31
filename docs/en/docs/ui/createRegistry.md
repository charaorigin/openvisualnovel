---
title: "createRegistry"
description: "Create an isolated DOM component registry."
---

# createRegistry

[Docs home](../README.md) · [Back to chapter](README.md)

Create an isolated DOM component registry.

```text
createRegistry(preset = {}): Registry
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `preset?` | `object` | Factories keyed by slot and then variant, empty by default |

## Return value and behavior

Returns register, install, select and resolve. Each player keeps its own selections.

## Example

```js
import { createRegistry, defaultPreset, optionalVariants } from '@charaorigin/openvn-ui'
const registry = createRegistry(defaultPreset)
registry.install(optionalVariants)
console.log(registry.select('textbox', 'bare').variant)
```
