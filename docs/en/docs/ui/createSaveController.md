---
title: "createSaveController"
description: "Manage asynchronous saves, loads and pagination."
---

# createSaveController

[Docs home](../README.md) · [Back to chapter](README.md)

Manage asynchronous saves, loads and pagination.

```text
createSaveController(options): SaveController
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `mode` | `string` | save or load |
| `pageSize?` | `number` | Positive number of slots per page, default 10 |
| `list` | `(page,pageSize)=>Promise<Summary[]>` | Read summaries. May return all slots |
| `select` | `(slot:number)=>Promise<void>` | Perform a save or load |
| `render` | `(model)=>void` | Refresh the [createSaveSlots](createSaveSlots.md) model |

## Return value and behavior

Returns selectPage, selectSlot and destroy. Renders busy first and refreshes the list after writing. Errors populate model.error. Stale requests leave the latest page intact.

## Example

```js
import { createSaveController, createSaveSlots } from '@charaorigin/openvn-ui'

export function showSaves(root, engine) {
  const controller = createSaveController({
    mode: 'save', pageSize: 10,
    list: () => engine.listSaves(),
    select: slot => engine.save(slot),
    render: model => grid.update(model)
  })
  const grid = createSaveSlots(root, controller)
  void controller.selectPage(1)
  return () => { controller.destroy(); grid.destroy() }
}
```
