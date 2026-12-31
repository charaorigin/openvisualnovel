---
title: "SaveError"
description: "Identify the cause of a save error."
---

# SaveError

[Docs home](../README.md) · [Back to chapter](README.md)

Identify the cause of a save error.

```text
new SaveError(code, detail: string)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `code` | `string` | INVALID_SAVE for invalid data, SCENE_BUSY when saving is blocked, NOT_READY before initialization, WRITE_FAILED on write errors |
| `detail` | `string` | Specific reason |

## Return value and behavior

Returns an Error. Branch on code. Storage reads and invalid slot arguments can also throw ordinary exceptions.

## Example

```js
import { SaveError } from '@charaorigin/openvn-engine'

try { await engine.load(0) }
catch (error) {
  if (error instanceof SaveError) console.warn(error.code)
  else throw error
}
```
