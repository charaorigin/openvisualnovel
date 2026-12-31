---
title: "catalog.activate"
description: "Activate the prepared pack version."
---

# catalog.activate

[Docs home](../README.md) · [Back to chapter](README.md)

Activate the prepared pack version.

```text
catalog.activate(): Promise<void>
```

## Parameters

None.

## Return value and behavior

Available only on MountedCatalog. Startup normally calls it after prepareTitle succeeds. Applications get read access through the Catalog on engine.resources.

## Example

```js
const mounted = await source.mount(task)
try {
  task.assertCurrent()
  await mounted.activate()
} finally { mounted.dispose() }
```

Follow [createPackSource](createPackSource.md) to create source. Use the current startup task for task and the mounted asset catalog for catalog.
