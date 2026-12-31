---
title: "安装 OpenVN CLI 与创建作品"
description: "全局安装 @charaorigin/openvn，初始化独立项目，开始写剧本和开发玩家界面。"
---

# 安装 OpenVN CLI 与创建作品

[文档首页](../README.md) · [返回创作流程](README.md)

## 安装 CLI

安装 [Node.js 24 LTS](https://nodejs.org/) 和随附的 npm，然后打开终端。全局安装一次 `@charaorigin/openvn` 就能使用 `openvn` 和 `openvn-cli`。下面两条版本命令应输出相同的版本号。

```sh
npm install -g @charaorigin/openvn
openvn --version
openvn-cli --version
```

升级时重新执行上面的安装命令即可。已有作品会保留自己的剧本、界面与玩家代码。

如果系统找不到 `openvn`，重新打开终端并确认 npm 的全局可执行文件目录在 PATH 中。运行 `openvn --help` 查看命令列表。

## 用 CLI 初始化作品

进入存放作品的父目录，创建名为 `my-story` 的作品。以下命令中的 `openvn` 都可以换成 `openvn-cli`。例如 `openvn-cli init my-story` 与 `openvn init my-story` 效果相同，任选一个执行即可。

```sh
openvn init my-story
cd my-story
openvn install
openvn dev
```

`openvn init` 会将内置示例《灯塔来信》的剧本、素材、界面配置和玩家代码复制到新目录。每个项目拥有独立的存档键和产品 ID。在已有的空目录中可以运行 `openvn init .`，非空目录不会被覆盖。

`openvn install` 安装当前作品的依赖，需要联网。此后只需在作品目录运行 `openvn dev` 即可继续创作。

## 改写第一句对白

打开终端显示的地址，默认是 [http://127.0.0.1:3000](http://127.0.0.1:3000/)。点击「开始游戏」，找到林汐的第一句对白。用文本编辑器打开 `public/game/scene/start.txt`，保留前两行的背景与角色指令，把第一句对白改为以下内容。

```openvn
林汐:你来得正好，最后一班船还没走。;
```

保存为 UTF-8。页面自动刷新后，再次开始游戏，检查新对白。按 Ctrl+C 停止预览。如需更换端口，运行 `openvn dev --port 3100`。

## 找到作品文件

以下路径都从新建的 `my-story/` 开始。以后只在这个项目里创作和开发。

| 路径 | 用途 |
| --- | --- |
| `public/game/config.txt` | 作品名、存档键和功能开关 |
| `public/game/scene/` | 入口 `start.txt` 和其他场景 |
| `public/game/background/`、`public/game/figure/` 等 | 背景、角色等素材 |
| `public/game/template/template.json` | 选择内置界面 |
| `public/game/template/screens/` | 自定义作者界面 |
| `src/main.react.tsx` | 本作品的玩家入口 |
| `openvn.build.json` | 产品标识、版本和导出设置 |

新作品可以直接使用 CLI 生成的 `Game_key` 和 `product.id`。迁移旧作品时先备份，再保留原有标识和资源路径。详见[作品设置](../openvn/config.md)。

## 检查和编译

```sh
openvn typecheck
openvn build
openvn preview
```

`openvn typecheck` 单独检查 TypeScript 代码。`openvn build` 也会检查类型，然后生成可部署的 `dist/` 网站。`openvn preview` 默认通过 4173 端口预览上次编译的结果。修改作品后重新编译，生产预览才会更新。

接下来可按[第一课](../script/first-story.md)编写分支剧情、[开发界面](development.md)或[编译发布](release.md)。
