---
title: "setVar · Set variables and scope"
description: "Set variables and scope."
---

# setVar · Set variables and scope

[Docs home](../README.md) · [Back to chapter](README.md)

Writes to GameVar in the current save by default. Lookup order is local, game, then global. Double-quote strings to distinguish them from variable names. random() returns a fraction, random(n) an integer from 0 through n and random(a,b) includes both endpoints.

## Syntax

```text
setVar:variable=expression -local;
setVar:variable=expression -global;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `variable` | `string` | Left side of the assignment. Prefer ASCII letters, underscores and digits |
| `expression` | `scalar` | String, number, boolean, variable or expression |
| `local?` | `boolean` | Write to the current local scope |
| `global?` | `boolean` | Write persistent player data. Takes precedence over local |

## Example

```openvn
setVar:coins=2;
setVar:coins=coins+1;
setVar:visited=true -global;
setVar:dice=random(1,6) -local;
:I have {coins} coins and rolled {dice}.;
```

Command ID `17`. The parser adds `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
