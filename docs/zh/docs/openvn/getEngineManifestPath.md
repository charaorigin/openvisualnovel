---
title: "确认版本与资源清单"
description: "查看 CLI 版本，核对编译后网站中的玩家版本和作品标识。"
---

# 确认版本与资源清单

[文档首页](../README.md) · [返回本章](README.md)

在作品目录查看已安装的 CLI 版本，再编译当前项目。

```sh
openvn --version
openvn build
```

- `dist/openvn-engine.json` 记录本次编译使用的玩家版本。既有作品的玩家版本可能与新安装的 CLI 不同。
- `dist/content/manifest.json` 记录作品标识、资源版本和分包列表。其中的 `gameId` 应与作品 `openvn.build.json` 中的 `product.id` 一致。

如果更新网页后缺少图片或声音，运行 `openvn preview` 检查本地结果，再核对线上清单与分包是否来自同一构建。请保留生成文件，修改作品后重新编译。
