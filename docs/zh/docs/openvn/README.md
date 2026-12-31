---
title: "OpenVN · 默认玩家模板"
description: "在 CLI 创建的项目中编写作品、选择界面并准备发布。"
---

# OpenVN · 默认玩家模板

[文档首页](../README.md) · [基于模板创作](../guide/README.md)

用 [OpenVN CLI](../guide/quick-start.md) 创建作品后，项目已包含 React + Pixi 玩家、剧情引擎、资源加载、浏览器存档和默认界面。剧本和素材放在项目的 `public/game/`。

## 按创作目标查找

| 想做什么 | 修改位置或指南 |
| --- | --- |
| 编写剧情和添加图片、声音 | `public/game/scene/` 与素材目录，见[脚本教程](../script/README.md) |
| 改作品名、存档键和菜单 | [`public/game/config.txt`](config.md) |
| 选择标题、对白框和选项外观 | `public/game/template/template.json`，见[界面与玩家开发](../guide/development.md) |
| 改全局样式 | `public/game/userStyleSheet.css` |
| 添加作者界面组件 | `public/game/template/screens/`，见[屏幕定制](screens.md) |
| 本地运行和构建 | [快速启动](../guide/quick-start.md) · [编译与发布](../guide/release.md) |

保存剧情、配置、素材和作者界面后，运行 `openvn dev` 预览。不要直接修改 `dist/` 或生成的 `public/content/`，它们会在准备资源或构建时重新生成。

## 编译作品

在作品目录运行 `openvn build`，再运行 `openvn preview` 检查网页。需要工程包或其他平台时使用 [openvn export](../builder/README.md)。
