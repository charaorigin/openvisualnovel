---
title: "task.onCancel"
description: "Register cleanup during startup."
---

# task.onCancel

[Docs home](../README.md) · [Back to chapter](README.md)

Register cleanup during startup.

```text
task.onCancel(callback: Cancel): Cancel
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `callback` | `()=>void` | Cleanup on cancellation or initialization failure |

## Return value and behavior

Returns an unregister function. Runs callback immediately for a canceled task. Successful startup clears callbacks. The host or catalog releases long-lived resources.

## Example

```js
const abort = new AbortController()
const off = task.onCancel(() => abort.abort())
try {
  const response = await fetch('./content/manifest.json', { signal: abort.signal })
  console.log(await response.json())
} finally { off() }
```

Use this example inside prepareTitle(catalog, task) in [createEngine](createEngine.md) or a custom startup driver.
