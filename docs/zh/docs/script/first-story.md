---
title: "第一课 · 末班车"
description: "编写一个有名字输入、车票选择和两条路线的故事。"
---

# 第一课 · 末班车

[文档首页](../README.md) · [返回本章](README.md)

先按[快速启动](../guide/quick-start.md)创建作品并运行 `openvn dev`。在作品目录中的 `public/game/scene/` 下新建 `station.txt`，保存为 UTF-8。下面只用到了示例自带的 `background/pier.webp`。

```openvn
changeBg:pier.webp -next;
getUserInput:hero -title=你的名字？ -defaultValue=夏 -buttonText=出发 -rule=^.{1,8}$ -ruleText=请填1到8个字符;
站长:{hero}，这是今天最后一班车。;
setVar:coins=2;
choose:买票上车:buy|留下等人:stay -label=你想怎么做？;
label:buy;
setVar:coins=coins-2;
:口袋里还剩 {coins} 枚硬币。;
jumpLabel:finish;
label:stay;
:有人在远处喊我的名字。;
label:finish;
:钟敲了十二下。;
end;
```

## 接入标题

备份 `public/game/scene/start.txt`，在它的第一行前新增下面一行，保留原来的码头剧情。

```openvn
changeScene:station.txt;
```

保存并等待浏览器刷新，再点击“开始游戏”。移除新增行即可恢复原入口。保留 CLI 生成的 [Game_key](../openvn/config.md)。

## 自测两条路线

1. 用空名字提交，确认显示校验提示。填“阿禾”，应出现“阿禾，这是今天最后一班车。”
2. 推进到选择处，保存至一个空档位。选“买票上车”，确认剩余 0 枚硬币，下一句是钟声。
3. 读回刚才的存档。选“留下等人”，应先看到有人喊名字的台词，两条路线都以钟声收尾。

## 加一个买票条件

把 `setVar:coins=2;` 改成 `setVar:coins=1;`，再用下行替换原选择行。此时买票按钮不可点击，留下仍然可选。

```openvn
choose:[coins>=2]->买票上车:buy|留下等人:stay -label=你想怎么做？;
```

下一课看[语法与通用参数](syntax.md)。
