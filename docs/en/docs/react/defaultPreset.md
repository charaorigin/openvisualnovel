---
title: "defaultPreset"
description: "Install default screens."
---

# defaultPreset

[Docs home](../README.md) · [Back to chapter](README.md)

Install default screens.

```text
defaultPreset: Preset
```

## Parameters

None.

## Return value and behavior

Covers title, textbox, choose, save, load, options, backlog, flowchart, extra, menuPanel, bottomControlPanel and globalDialog. Save and load use grid-2x5, options uses tabbed-classic, extra uses gallery-classic and the rest use default. The outer keys are slot names and inner keys are variant names.

## Example

```js
import { createScreenRegistry } from '@charaorigin/openvn-react'
import { defaultPreset } from '@charaorigin/openvn-react/screens'
const registry = createScreenRegistry()
registry.install(defaultPreset)
registry.select('textbox', 'default')
```
