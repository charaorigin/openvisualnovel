---
title: "BootError"
description: "Represent a startup error."
---

# BootError

[Docs home](../README.md) · [Back to chapter](README.md)

Represent a startup error.

```text
new BootError(phase: Phase, message: string, packId?: string, retryable?: boolean)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `phase` | `Phase` | Failed phase, such as manifest, download or unpack |
| `message` | `string` | Error details |
| `packId?` | `string` | Affected pack ID |
| `retryable?` | `boolean` | Defaults to true. Usually false for format errors |

## Return value and behavior

Returns an Error. The startup controller records the phase in error.at and the pack ID at the top level of the startup snapshot.

## Example

```js
import { BootError } from '@charaorigin/openvn-engine'

const failure = new BootError('manifest', 'Missing version', undefined, false)
console.log(failure.phase, failure.retryable)
```
