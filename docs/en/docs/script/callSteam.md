---
title: "callSteam · Request a Steam achievement"
description: "Request a Steam achievement."
---

# callSteam · Request a Steam achievement

[Docs home](../README.md) · [Back to chapter](README.md)

The host must provide electronFuncs.steam and configure Steam_AppID. A website without the bridge cannot unlock achievements.

## Syntax

```text
callSteam:unlock -achievementId=achievementId;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `content` | `string` | The current adapter reads only arguments |
| `achievementId` | `string` | Steam achievement ID. Omit to skip the request |

## Example

```openvn
callSteam:unlock -achievementId=FIRST_TRIP;
:The first trip is over.;
```

Command ID `34`. The parser adds `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
