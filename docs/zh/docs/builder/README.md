---
title: "Builder · 检查与分发"
description: "检查作品资源并构建可编辑工程、网站、单 HTML、桌面端和 Android 应用。"
---

# Builder · 检查与分发

[文档首页](../README.md)

按[快速启动](../guide/quick-start.md)完成安装和初始化后，在作品目录检查构建环境、剧本与资源，再导出可编辑工程和网页。

```sh
openvn doctor
openvn inspect
openvn export --target project,web
```

CLI 读取作品的 `openvn.build.json`。导出使用标准玩家和 `public/game/` 下的内容，包括作者屏幕。如果修改了作品自己的玩家代码，请用 `openvn build` 编译该版本的网站。

## 配置与产物

目录相对于配置文件解析。修改 `product.id`、名称和版本后再生成自己的发布包。若把作品移出模板默认目录，更新 `gameDir` 指向自己的 `game/` 文件夹。

```json
{
  "schemaVersion": 1,
  "gameDir": "public/game",
  "outputDir": "artifacts",
  "product": { "id": "org.example.station", "name": "末班车", "version": "1.0.0" },
  "targets": ["project", "web"],
  "web": { "base": "./", "archive": true }
}
```

| --target | 用途 | 发布注意事项 |
| --- | --- | --- |
| project | 可编辑工程 | 检查素材、配置和脚本是否完整 |
| web | 静态网站 | 整体发布 web/，保留 content/ |
| single-html | 单文件播放器 | 另行部署清单和资源包 |
| electron | 桌面端 | 默认 Windows x64 NSIS，可用 --no-cn-mirrors 切换镜像 |
| android | Android 应用 | --variant debug 调试，release 需先通过签名检查 |

`--config` 选择配置，`--game-dir` 临时替换输入，`--output-dir` 指定输出。构建会先检查剧本和资源，再将产物写入独立的运行编号目录。自动化读取 JSON 可运行 `openvn inspect --json`。

## 单 HTML

将下列字段合入配置，替换示例域名，再运行 `openvn export --target single-html`。

```json
{
  "singleHtml": {
    "ui": "react",
    "stage": "pixi",
    "manifestUrl": "https://cdn.example.org/station/content/manifest.json"
  }
}
```

先把 `single-html/content/releases/` 同步到远端相同层级，再上传 manifest.json。为清单和分包配置跨域读取，最后分发 `single-html/player/index.html`。首次运行仍需网络。

## CLI 命令

- [`openvn doctor`](doctor.md)　检查构建环境
- [`openvn inspect`](inspect.md)　分析剧本与资源
- [`openvn export`](build.md)　导出一个或多个目标
