---
title: "pixiInit · Clear all weather layers"
description: "Clear all weather layers."
---

# pixiInit · Clear all weather layers

[Docs home](../README.md) · [Back to chapter](README.md)

Removes all stage layers starting with pixi: and leaves backgrounds and sprites intact.

## Syntax

```text
pixiInit;
```

## Parameters

No command-specific arguments.

## Example

```openvn
pixiPerform:heavySnow;
:Snow began to fall.;
pixiInit;
:The sky cleared.;
```

Command ID `6`. The parser adds `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
