---
title: "__commment · Comments and blank lines"
description: "Comments and blank lines."
---

# __commment · Comments and blank lines

[Docs home](../README.md) · [Back to chapter](README.md)

Use an ASCII semicolon for comments. The engine uses `__commment` internally. Blank lines and multiline placeholders preserve source line numbers.

## Syntax

```text
; Single-line comment
:Text; End-of-line comment
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `comment` | `string` | Text after the first unescaped ASCII semicolon |

## Example

```openvn
; Opening
:The train is here\; hurry up!; The text contains a semicolon
```

Command ID `28`. The parser adds `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
