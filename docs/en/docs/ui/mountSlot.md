---
title: "mountSlot"
description: "Mount a registered screen in a container."
---

# mountSlot

[Docs home](../README.md) · [Back to chapter](README.md)

Mount a registered screen in a container.

```text
mountSlot(root, registry, screen, actions = {}): Slot
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `root` | `HTMLElement` | Outer container |
| `registry` | `Registry` | Result of createRegistry |
| `screen` | `string` | Slot name such as choose |
| `actions?` | `object` | Callbacks passed to the factory, empty by default |

## Return value and behavior

Returns async update(model, variant?) and synchronous destroy(). Keeps the previous screen until an asynchronous factory finishes. Stale actions are ignored.

## Example

```js
import { createRegistry, defaultPreset, mountSlot } from '@charaorigin/openvn-ui'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('main'))
const slot = mountSlot(root, createRegistry(defaultPreset), 'choose', {
  choose(requestId, id) {
    console.log(requestId, id)
    void slot.update(null)
  }
})
await slot.update({
  requestId: 'q1', label: 'Where to?',
  options: [{ id: '1', text: 'Enter the station', disabled: false }]
})
```
