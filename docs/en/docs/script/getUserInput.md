---
title: "getUserInput · Prompt the player and validate input"
description: "Prompt the player and validate input."
---

# getUserInput · Prompt the player and validate input

[Docs home](../README.md) · [Back to chapter](README.md)

Waits for [submitInput](../engine/submitInput.md). After validation, empty input uses the default or a single space if unset. Preview mode uses the default directly or an empty string if unset.

## Syntax

```text
getUserInput:variable -title=Title -defaultValue=defaultValue;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `variable` | `string` | Game variable to write on success |
| `title?` | `string` | Title, default Please Input |
| `buttonText?` | `string` | Defaults to OK |
| `defaultValue?` | `string` | Initial value, empty by default |
| `rule?` | `string` | JavaScript regular expression without surrounding slashes |
| `ruleFlag?` | `string` | Regular expression flags such as i |
| `ruleText?` | `string` | Validation error message |

## Example

```openvn
getUserInput:hero -title=What should I call you? -defaultValue=Xia -buttonText=Confirm -rule=^.{1,8}$ -ruleText=Enter 1 to 8 characters;
Stationmaster:{hero}, keep your ticket safe.;
```

Command ID `31`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
