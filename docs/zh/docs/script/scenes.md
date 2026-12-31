---
title: "第三课 · 拆分场景与资源"
description: "拆分场景、传递局部参数、获取返回值并声明动态资源。"
---

# 第三课 · 拆分场景与资源

[文档首页](../README.md) · [返回本章](README.md)

把重复的票价计算单独放在 `scene/ticket.txt`。调用方传入的 price 是局部变量，返回值写入调用方指定的游戏变量。

## scene/start.txt

```openvn
setVar:coins=5;
callScene:ticket.txt -price=2 -writeReturnTo=total;
setVar:coins=coins-total;
:找回 {coins} 枚硬币。;
end;
```

## scene/ticket.txt

```openvn
setVar:fee=1 -local;
return:price+fee;
```

预期显示“找回 2 枚硬币。”如果无需回到原文件，改用 [changeScene](changeScene.md)。场景路径从 scene 目录算起，子目录写作 `chapter1/platform.txt`。

## 资源路径

| 指令 | 相对于 game 的目录 | 示例 |
| --- | --- | --- |
| changeBg、unlockCg | background/ | `changeBg:pier.webp;` |
| changeFigure、changeFigureDiff、miniAvatar | figure/ | `changeFigure:lin.webp;` |
| bgm、unlockBgm | bgm/ | `bgm:station.ogg;` |
| playEffect、对白语音 | vocal/ | `playEffect:bell.ogg;` |
| playVideo | video/ | `playVideo:train.mp4;` |

音频和视频示例需要自行准备相应文件。文件名大小写要与资源一致。

## 动态背景

若文件名来自变量，打包前在 `game/dynamic-resources.json` 中声明所有候选，合并已有条目。键保留脚本中的原始表达式。

```openvn
setVar:bg=pier.webp;
changeBg:{bg} -next;
:天快亮了。;
```

```json
{
  "background/{bg}": ["pier.webp", "tower.webp"]
}
```

用 [Builder](../builder/README.md) 的 inspect 检查引用，发布前逐条走完动态分支。
