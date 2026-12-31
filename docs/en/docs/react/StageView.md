---
title: "StageView"
description: "Manage stage mounting and cleanup."
---

# StageView

[Docs home](../README.md) · [Back to chapter](README.md)

Manage stage mounting and cleanup.

```text
StageView(props)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `stage` | `StageMount` | Implement mount(container: HTMLDivElement), optionally returning a cleanup function |

## Return value and behavior

Returns the stage div. Calls mount after layout and cleans up on unmount or stage replacement. Keep the instance stable and mount before boot.

## Example

```tsx
import { StageView, type StageMount } from '@charaorigin/openvn-react'

export function Scene({ stage }: { stage: StageMount }) {
  return <StageView stage={stage} />
}
```

For stage, see [createPixiStage](createPixiStage.md).
