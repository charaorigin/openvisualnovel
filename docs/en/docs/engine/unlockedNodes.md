---
title: "unlockedNodes"
description: "List unlocked nodes."
---

# unlockedNodes

[Docs home](../README.md) · [Back to chapter](README.md)

List unlocked nodes.

```text
engine.unlockedNodes(): Promise<string[]>
```

## Parameters

None.

## Return value and behavior

Each string joins chart and node with a hyphen. Returns an empty array without records.

## Example

```js
const unlocked = new Set(await engine.unlockedNodes())
console.log(unlocked.has('line1-station'))
```

Use a booted [engine](createEngine.md). For browser persistence, see [indexedStorage](indexedStorage.md).
