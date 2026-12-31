---
title: "openvn export"
description: "从作品目录导出一个或多个交付目标。"
---

# openvn export

[文档首页](../README.md) · [返回本章](README.md)

先预演导出计划，再实际生成产物。省略 `--target` 时，命令读取 `openvn.build.json` 的 `targets`。

```sh
openvn export --target project,web --dry-run
openvn export --target project,web
```

| 参数 | 作用 |
| --- | --- |
| `--target` | 选择 `project`、`web`、`single-html`、`electron`、`android`，多个目标用英文逗号分隔 |
| `--config` | 指定配置文件 |
| `--game-dir` | 临时指定作品目录 |
| `--output-dir` | 指定输出位置，默认 `artifacts/` |
| `--static-js` | 为网页目标生成静态 JS 资源包 |
| `--variant` | Android 构建模式，可选 `debug` 或 `release` |
| `--no-cn-mirrors` | 禁用 Electron 国内镜像 |
| `--dry-run` | 只检查环境和计划 |
| `--json` | 输出机器可读报告 |

多目标导出可能只有部分成功。核对报告中的 `status`、`targets` 和 `exitCode`，根据 `output` 找到产物目录。导出使用标准玩家。若要发布当前项目自行修改的玩家网页，使用 [openvn build](../guide/release.md)。
