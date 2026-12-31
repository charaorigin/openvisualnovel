---
title: "commands"
description: "Look up engine commands and default progression."
---

# commands

[Docs home](../README.md) · [Back to chapter](README.md)

Look up engine commands and default progression.

```text
commands: readonly { scriptType: number; scriptString: string; next: boolean }[]
```

## Parameters

None.

## Return value and behavior

Read-only array. scriptType is the numeric ID used in saves, scriptString is the command name and next indicates whether the parser adds -next by default. The `/commands` entry also exports definitions. See the [script index](../script/README.md).

## Example

```js
import { commands } from '@charaorigin/openvn-engine'

console.table(commands.filter(row => row.next))
```
