---
title: "stage.mount"
description: "Mount the stage."
---

# stage.mount

[Docs home](../README.md) · [Back to chapter](README.md)

Mount the stage.

```text
stage.mount(root)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `root` | `HTMLDivElement` | Stage container with explicit width and height |

## Return value and behavior

Returns an unmount function. Remounting is allowed after unmounting. Mounting twice or after permanent disposal throws.

## Example

```js
const root = document.body.appendChild(document.createElement('div'))
root.style.cssText = 'position:relative;height:60vh'
const detach = stage.mount(root)
detach()
```

Use a stage from [createPixiStage](createPixiStage.md). Run before the first mount.
