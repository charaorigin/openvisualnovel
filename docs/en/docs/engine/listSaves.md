---
title: "listSaves"
description: "List regular save summaries."
---

# listSaves

[Docs home](../README.md) · [Back to chapter](README.md)

List regular save summaries.

```text
engine.listSaves(): Promise<SaveSummary[]>
```

## Parameters

None.

## Return value and behavior

Sorted by ascending slot. Entries include slot, sceneId, text, saveTime (ISO timestamp) and previewImage (possibly empty). Excludes quick saves and nodes.

## Example

```js
const saves = await engine.listSaves()
const latest = saves.sort((a, b) => b.saveTime.localeCompare(a.saveTime))[0]
console.log(latest?.text)
```

Use a booted [engine](createEngine.md). For browser persistence, see [indexedStorage](indexedStorage.md).
