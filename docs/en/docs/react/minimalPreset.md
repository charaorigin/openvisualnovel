---
title: "minimalPreset"
description: "Install only dialogue and choices."
---

# minimalPreset

[Docs home](../README.md) · [Back to chapter](README.md)

Install only dialogue and choices.

```text
minimalPreset: Preset
```

## Parameters

None.

## Return value and behavior

Includes only default for textbox and choose, useful for hosts with their own title and menus. Keys are slot names followed by variant names.

## Example

```js
import { createScreenRegistry } from '@charaorigin/openvn-react'
import { minimalPreset } from '@charaorigin/openvn-react/screens'
const registry = createScreenRegistry()
registry.install(minimalPreset)
registry.select('textbox', 'default')
```
