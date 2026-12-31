---
title: "找到网页发布目录"
description: "用 openvn build 编译玩家并找到可部署的网站。"
---

# 找到网页发布目录

[文档首页](../README.md) · [返回本章](README.md)

在[初始化的作品目录](../guide/quick-start.md)运行以下命令。

```sh
openvn build
openvn preview --port 4173
```

构建成功后，作品目录下的 `dist/` 就是可以部署的网站。打开 [本地预览](http://127.0.0.1:4173/)，检查标题、背景和首段剧情。发布时保留 `dist/` 内的文件和子目录结构。

若运行的是 `openvn export --target web`，网站位于本次导出目录中的 `web/`。导出设置见[检查与分发](../builder/README.md)。
