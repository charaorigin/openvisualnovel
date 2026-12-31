---
title: "Lesson 3 · Scenes and assets"
description: "Split scenes, pass local arguments, receive return values and declare dynamic assets."
---

# Lesson 3 · Scenes and assets

[Docs home](../README.md) · [Back to chapter](README.md)

Move repeated fare calculations to `scene/ticket.txt`. The caller passes price as a local variable and specifies the game variable for the result.

## scene/start.txt

```openvn
setVar:coins=5;
callScene:ticket.txt -price=2 -writeReturnTo=total;
setVar:coins=coins-total;
:I got {coins} coins in change.;
end;
```

## scene/ticket.txt

```openvn
setVar:fee=1 -local;
return:price+fee;
```

Expect “I got 2 coins in change.” Use [changeScene](changeScene.md) for a one-way transfer. Paths are relative to scene, including subdirectories such as `chapter1/platform.txt`.

## Asset paths

| Command | Folder relative to game | Example |
| --- | --- | --- |
| changeBg, unlockCg | background/ | `changeBg:pier.webp;` |
| changeFigure, changeFigureDiff, miniAvatar | figure/ | `changeFigure:lin.webp;` |
| bgm, unlockBgm | bgm/ | `bgm:station.ogg;` |
| playEffect and dialogue voice | vocal/ | `playEffect:bell.ogg;` |
| playVideo | video/ | `playVideo:train.mp4;` |

Supply your own files for audio and video examples. Match file name case exactly.

## Dynamic backgrounds

When a variable supplies a file name, merge all possible files into `game/dynamic-resources.json` before packaging. Use the original expression as the key.

```openvn
setVar:bg=pier.webp;
changeBg:{bg} -next;
:Dawn is near.;
```

```json
{
  "background/{bg}": ["pier.webp", "tower.webp"]
}
```

Check references with [Builder](../builder/README.md) inspect and play through each dynamic branch before release.
