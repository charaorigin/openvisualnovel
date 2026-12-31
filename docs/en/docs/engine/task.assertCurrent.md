---
title: "task.assertCurrent"
description: "Check whether a startup task is still current."
---

# task.assertCurrent

[Docs home](../README.md) · [Back to chapter](README.md)

Check whether a startup task is still current.

```text
task.assertCurrent(): void
```

## Parameters

None.

## Return value and behavior

Throws if canceled, disposed or superseded. Call after each asynchronous read before changing shared state.

## Example

```js
const text = await catalog.readText('config.txt')
task.assertCurrent()
console.log(text)
```

Use this example inside prepareTitle(catalog, task) in [createEngine](createEngine.md) or a custom startup driver.
