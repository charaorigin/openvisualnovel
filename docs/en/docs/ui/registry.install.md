---
title: "registry.install"
description: "Install variants in bulk."
---

# registry.install

[Docs home](../README.md) · [Back to chapter](README.md)

Install variants in bulk.

```text
registry.install(variants)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `variants` | `object` | Nested map with component factories as inner values |

## Return value and behavior

Returns void. Registers entries in sequence and throws on duplicates.

## Example

```js
import { optionalVariants } from '@charaorigin/openvn-ui'
registry.install(optionalVariants)
```

This example uses a registry with defaultPreset installed via [createRegistry](createRegistry.md).
