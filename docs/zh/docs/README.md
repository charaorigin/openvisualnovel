---
title: "OpenVN 使用与开发文档"
description: "按创作和开发目标查找 OpenVN 的入门步骤、脚本指令和各模块 API。"
---

# OpenVN 使用与开发文档

用文本编写剧情，在浏览器里预览，再发布为网页或应用。先[安装 OpenVN CLI](guide/quick-start.md)，在自己的项目中创作和开发。

## 从一个目标开始

| 我想做什么 | 阅读顺序 |
| --- | --- |
| 基于模板创作并发布作品 | [创作流程](guide/README.md) → [快速启动](guide/quick-start.md) → [脚本教程](script/first-story.md) → [编译与发布](guide/release.md) |
| 让 Agent 协助创作或开发 | [Agent 创作指南](guide/agent-guide.md) |
| 查指令和参数 | [脚本手册](script/README.md) · [选择](script/choose.md) · [变量](script/setVar.md) · [立绘](script/changeFigure.md) |
| 在作品中开发界面 | [界面与玩家开发](guide/development.md) → [更换屏幕](openvn/screens.md) → [React 组件](react/README.md) |
| 编译并交付 | [编译与发布](guide/release.md) → [Builder](builder/README.md) |

## 模块参考

| 功能 | 查阅内容 |
| --- | --- |
| [OpenVN CLI](guide/quick-start.md) | 初始化项目、开发预览、类型检查与编译 |
| [parser](parser/README.md) | 脚本、配置、续行和资源引用 |
| [engine](engine/README.md) | 启动、推进、输入、存档、驱动和资源包 |
| [react](react/README.md) | React 组件、Hooks、屏幕注册表和 Pixi 舞台 |
| [ui](ui/README.md) | 原生 DOM 组件、插槽、存读档控制器和舞台 |
| [openvn](openvn/README.md) | 默认玩家、作品配置与作者界面 |
| [builder](builder/README.md) | 环境检查、剧本检查与多平台导出 |

## 示例约定

先用 [CLI 创建作品](guide/quick-start.md)，随后在作品根目录执行命令。剧本和素材路径相对于 `public/game/` 目录。API 示例中 `?` 表示可选参数。页面中只展示一次操作的片段沿用对应章节创建的实例。时间默认使用毫秒。

[开发指南目录](guide/README.md) · [脚本教程目录](script/README.md)
