---
title: "Loading"
description: "Show startup progress and recovery controls."
---

# Loading

[Docs home](../README.md) · [Back to chapter](README.md)

Show startup progress and recovery controls.

```text
Loading()
```

## Parameters

None.

## Return value and behavior

Returns null when ready. Offers retry after cancellation or a retryable error. Loading can be canceled.

## Example

```tsx
import { Loading } from '@charaorigin/openvn-react'

<Loading />
```

Place inside [GameProvider](GameProvider.md). GameScreens already mounts this component.
