---
title: "作品设置与存档兼容"
description: "配置标题、存档键、流程图和鉴赏菜单。"
---

# 作品设置与存档兼容

[文档首页](../README.md) · [返回本章](README.md)

修改 `public/game/config.txt`。每行写一个键值，大小写与示例一致。

```text
Game_name:末班车;
Game_key:org.example.station;
Title_img:tower.webp;
Enable_Appreciation:true;
Enable_flowchart:true;
```

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `Game_name` | `string` | 页面和标题界面的作品名称，缺省 OpenVN |
| `Game_key` | `string` | 独立存储键。新作品使用新键，旧作品升级保留原键 |
| `Title_img` | `string` | 标题背景，位于 background/，缺省不显示 |
| `Enable_Appreciation` | `boolean` | 设为 false 隐藏鉴赏菜单 |
| `Enable_flowchart` | `boolean` | 为真且有 flowchart.json 时读取节点 |
| `Steam_AppID` | `string` | 支持 Steam 的宿主初始化所用 ID |

`Enable_Continue` 在当前 React 标题绑定中没有单独开关作用。继续按钮取决于是否有普通存档，按 saveTime 选最新项。快存不在这个列表内。

## 流程图

下例展示模板读取的最小字段。可对照 `public/game/flowchart.json` 修改。sceneName 要匹配 scene 目录内的相对路径。

```json
{
  "flowcharts": [{
    "id": "main",
    "nodes": [
      { "id": "platform", "data": { "label": "站台", "sceneName": "station.txt" } }
    ]
  }]
}
```

第一次提交包含对白的批次时才会保存对应节点。只有选择和跳转的入口文件可能不会解锁。没有可用节点时菜单隐藏。参见 [saveNode](../engine/saveNode.md)。

## 迁移旧作品

先备份 game 目录与玩家存档，保持 Game_key、来源、场景路径和资源 ID 一致。场景游标和已读历史依赖语句位置，大幅调整前用旧档测试读档、分支与回看。更改浏览器来源或清除站点数据会影响存档可见性。
