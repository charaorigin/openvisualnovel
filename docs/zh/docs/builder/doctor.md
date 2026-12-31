---
title: "openvn doctor"
description: "检查作品的构建环境与各平台前置条件。"
---

# openvn doctor

[文档首页](../README.md) · [返回本章](README.md)

在作品目录运行检查。未指定目标时，命令读取 `openvn.build.json` 中的 `targets`。

```sh
openvn doctor
openvn doctor --target web,android
openvn doctor --target electron --json
```

检查包括 Node.js、npm、项目依赖、输入输出目录权限和目标平台工具。Android 需要 JDK 21 和 Android SDK 35，Electron 当前要求 Windows x64。

使用 `--json` 可读取 `checks` 列表。每项的 `target` 是受影响的目标，`status` 是检查结果，`actual` 是实际值，`fix` 提供修复建议。退出码 0 表示检查通过，1 表示目标环境有误，2 表示共同前置条件或配置有误。
