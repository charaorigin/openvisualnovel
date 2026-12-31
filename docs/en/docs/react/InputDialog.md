---
title: "InputDialog"
description: "Handle script input requests."
---

# InputDialog

[Docs home](../README.md) · [Back to chapter](README.md)

Handle script input requests.

```text
InputDialog()
```

## Parameters

None.

## Return value and behavior

Returns null until ready or without an input request. Tracks IME composition, shows ruleText on validation failure and rebuilds the form when requestId changes.

## Example

```tsx
import { InputDialog } from '@charaorigin/openvn-react'

<InputDialog />
```

Place inside [GameProvider](GameProvider.md). GameScreens already mounts this component.
