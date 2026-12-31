---
title: "用 CLI 创作与发布"
description: "从 OpenVN 模板开始写剧本、配置作品、开发界面并构建发布。"
---

# 用 CLI 创作与发布

[文档首页](../README.md)

用 [OpenVN CLI](quick-start.md) 把只读模板复制到独立作品目录。在新项目的 `public/game/` 编写剧情、添加素材和配置界面，用 `openvn dev` 预览，再用 `openvn build` 编译网页。

安装一次 `@charaorigin/openvn` 即可使用 `openvn` 和 `openvn-cli`。两者的子命令和参数完全相同。

```sh
npm install -g @charaorigin/openvn
openvn init my-story
cd my-story
openvn install
openvn dev
```

| 阶段 | 阅读内容 | 结果 |
| --- | --- | --- |
| 创建作品 | [快速启动](quick-start.md) | 本地运行《灯塔来信》并找到作品文件 |
| 编写作品 | [脚本教程](../script/first-story.md) · [作品设置](../openvn/config.md) | 编写场景、配置作品标识和菜单 |
| 定制界面 | [界面与玩家开发](development.md) | 选择界面外观或加入作者组件 |
| 构建发布 | [编译与发布](release.md) | 构建网页、可编辑工程或其它平台产物 |

首次使用建议按表格顺序阅读。已有作品时，可直接从对应阶段开始。
