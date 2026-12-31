---
title: "optionalVariants"
description: "Install optional variants."
---

# optionalVariants

[Docs home](../README.md) · [Back to chapter](README.md)

Install optional variants.

```text
optionalVariants: Preset
```

## Parameters

None.

## Return value and behavior

Variants include classic and editorial-right for title, bare, black and classic for textbox, sleek-dark for choose, list-vertical and split-preview for save and load, single-scroll for options and split-tabs for extra. They share factories and switch layouts via data-variant. Keys are slot names followed by variant names.

## Example

```js
import { createRegistry } from '@charaorigin/openvn-ui'
import { defaultPreset, optionalVariants } from '@charaorigin/openvn-ui/screens'
const registry = createRegistry()
registry.install(defaultPreset)
registry.install(optionalVariants)
registry.select('textbox', 'bare')
```
