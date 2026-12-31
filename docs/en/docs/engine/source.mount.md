---
title: "source.mount"
description: "Mount an asset catalog for a startup task."
---

# source.mount

[Docs home](../README.md) · [Back to chapter](README.md)

Mount an asset catalog for a startup task.

```text
source.mount(task: BootTask): Promise<MountedCatalog>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `task` | `BootTask` | Valid startup task from the engine |

## Return value and behavior

Creates the catalog without activating the release. Normally pass source to createEngine to handle activation and disposal. The example wraps mounting to measure duration.

## Example

```js
const traced = {
  gameId: source.gameId,
  async mount(task) {
    const start = performance.now()
    const catalog = await source.mount(task)
    console.log('Mount time', performance.now() - start)
    return catalog
  }
}
```

Follow [createPackSource](createPackSource.md) to create source. Use the current startup task for task and the mounted asset catalog for catalog.
