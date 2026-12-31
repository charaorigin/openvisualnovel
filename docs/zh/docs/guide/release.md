---
title: "编译与发布"
description: "从 OpenVN 模板构建网页或多平台作品，并部署给玩家。"
---

# 编译与发布

[文档首页](../README.md) · [返回创作流程](README.md)

先用 [CLI 创建独立作品](quick-start.md)。下面的命令都在作品根目录运行。

## 构建静态网页

在本地检查完剧情和界面后，编译并预览生产版本。

```sh
openvn build
openvn preview
```

`openvn build` 会检查 TypeScript 并编译本项目的玩家代码，再生成 `dist/`。预览命令会打印本地地址。确认入口场景、图片、声音、分支和存档正常后，将 `dist/` 的全部内容部署到 HTTPS 静态站点。

发布时保留目录结构。若更新已有站点，先上传新的 `content/` 分包，再替换 `content/manifest.json`，减少玩家加载到新旧版本混合资源的情况。不要双击构建产物中的 HTML 作为验收方式，使用本地预览或 HTTP 站点。

## 构建可编辑工程和多平台产物

需要工程压缩包、单 HTML、桌面版或 Android 版时使用 [Builder](../builder/README.md)。CLI 已生成 `openvn.build.json`，其中 `gameDir` 指向 `public/game/`。`openvn export` 使用自带的标准玩家和作品内的作者屏幕，不会自动套用你对 `src/` 的修改。自定义玩家的网页请使用上面的 `openvn build`。

先运行检查，再构建指定的 `project` 和 `web` 目标：

```sh
openvn doctor
openvn inspect
openvn export --target project,web
```

产物写入 `artifacts/<作品 ID>/<版本>/<运行编号>/`。`project/` 是后续可编辑工程，`web/` 是静态网站。构建其它目标时，将目标名称替换为 `single-html`、`electron` 或 `android`。发行 Android 前需要配置签名信息。独立作品目录和完整参数见 [Builder 指南](../builder/README.md)。

## 常见发布问题

| 现象 | 检查方法 |
| --- | --- |
| 读取清单失败 | 检查部署路径、HTTPS、跨域设置和服务器返回类型 |
| 校验或解压失败 | 确认清单与分包来自同一构建，服务器没有改写文件 |
| 页面能打开但读不到旧档 | 检查协议、域名、端口、浏览器存储权限和 `Game_key` |
| 加载完成却没有声音 | 点击页面启用声音，再检查素材名、格式与音量 |
| 剧情显示命令名 | 检查英文标点和命令拼写，按[脚本索引](../script/README.md)核对写法 |

发布前确认 `Game_key` 是作品专用值，并检查 [MPL-2.0 许可](https://www.mozilla.org/MPL/2.0/)及所用素材的分发许可。
