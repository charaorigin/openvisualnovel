---
title: "Project settings and save compatibility"
description: "Configure the title, save key, flowchart and gallery menu."
---

# Project settings and save compatibility

[Docs home](../README.md) · [Back to chapter](README.md)

Edit `public/game/config.txt`. Use one key per line and match the capitalization in the example.

```text
Game_name:The Last Train;
Game_key:org.example.station;
Title_img:tower.webp;
Enable_Appreciation:true;
Enable_flowchart:true;
```

| Parameter | Type | Description |
| --- | --- | --- |
| `Game_name` | `string` | Game name on the page and title screen, default OpenVN |
| `Game_key` | `string` | Unique storage key. Use a new key for a new game and keep it during upgrades |
| `Title_img` | `string` | Title background in background/. Hidden by default |
| `Enable_Appreciation` | `boolean` | Set to false to hide the gallery menu |
| `Enable_flowchart` | `boolean` | Load nodes when true and flowchart.json exists |
| `Steam_AppID` | `string` | Initialization ID for Steam hosts |

The React title screen ignores `Enable_Continue` as a separate switch. Continue requires a regular save and selects the latest by saveTime. Quick saves are excluded.

## Flowchart

This example shows the minimum fields the template reads. Compare with `public/game/flowchart.json`. Match sceneName to the relative path inside the scene directory.

```json
{
  "flowcharts": [{
    "id": "main",
    "nodes": [
      { "id": "platform", "data": { "label": "Platform", "sceneName": "station.txt" } }
    ]
  }]
}
```

A node is saved on the first committed batch with dialogue. An entry with only choices and jumps might never unlock it. The menu stays hidden without available nodes. See [saveNode](../engine/saveNode.md).

## Migrate an existing game

Back up the game directory and player saves. Preserve Game_key, origin, scene paths and asset IDs. Cursors and read history rely on statement positions. Test loading, branching and history with old saves before major edits. Changing origin or clearing site data affects save visibility.
