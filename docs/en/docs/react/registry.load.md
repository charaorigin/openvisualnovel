---
title: "registry.load"
description: "Load screens and styles asynchronously."
---

# registry.load

[Docs home](../README.md) · [Back to chapter](README.md)

Load screens and styles asynchronously.

```text
registry.load(screen, id, loader, layer?): Promise<boolean>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `screen` | `ScreenId` | Slot name |
| `id` | `string` | Variant name |
| `loader` | `()=>Promise<Variant>` | Return component and optionally css, name and parts |
| `layer?` | `string` | Defaults to project, also accepts template |

## Return value and behavior

Returns true on success or false if superseded. On failure, keeps the existing UI and rejects. Use [slot.retry](slot.retry.md).

## Example

```tsx
await registry.load('choose', 'cards', async () => {
  const { CardChoices } = await import('@charaorigin/openvn-react/screens')
  return { component: CardChoices }
})
```

Create registry with [createScreenRegistry](createScreenRegistry.md). Preset installation examples start with an empty registry.
