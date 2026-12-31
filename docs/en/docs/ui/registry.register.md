---
title: "registry.register"
description: "Register or replace a screen factory."
---

# registry.register

[Docs home](../README.md) · [Back to chapter](README.md)

Register or replace a screen factory.

```text
registry.register(screen, variant, factory, options?)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `screen` | `string` | Slot name |
| `variant` | `string` | Nonempty variant name |
| `factory` | `function` | Accept root and actions and return an instance with update and destroy, synchronously or asynchronously |
| `options.replace?` | `boolean` | Defaults to false. Set true to replace an existing entry |

## Return value and behavior

Returns an undo function. Undoing a replacement restores the previous entry if still valid.

## Example

```js
import { createChoices } from '@charaorigin/openvn-ui'
const undo = registry.register('choose', 'plain', createChoices)
registry.select('choose', 'plain')
undo()
```

This example uses a registry with defaultPreset installed via [createRegistry](createRegistry.md).
