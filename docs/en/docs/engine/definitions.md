---
title: "definitions"
description: "Read the original command definitions."
---

# definitions

[Docs home](../README.md) · [Back to chapter](README.md)

Read command definitions without initializing the story parser.

```text
definitions: readonly { scriptString: string; scriptType: number; next: boolean }[]
```

## Parameters

None.

## Return value and behavior

Treat the raw definitions from `/commands` as read-only. scriptString is the command name, scriptType is its numeric ID and next controls automatic continuation. See [commands](commands.md) for the complete mapping.

## Example

```js
import { definitions } from '@charaorigin/openvn-engine/commands'

console.log(definitions.find(row => row.scriptString === 'choose'))
```
