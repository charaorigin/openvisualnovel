---
title: "showVars · Inspect current variables"
description: "Inspect current variables."
---

# showVars · Inspect current variables

[Docs home](../README.md) · [Back to chapter](README.md)

Serializes merged variables as JSON with “展示变量” (Show variables) as the speaker. Use it to check shadowing and remove the debugging line before release.

## Syntax

```text
showVars;
```

## Parameters

No command-specific arguments.

## Example

```openvn
setVar:ticket=true;
showVars;
```

Command ID `20`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
