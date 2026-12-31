---
title: "openvn inspect"
description: "分析作品剧本和资源引用。"
---

# openvn inspect

[文档首页](../README.md) · [返回本章](README.md)

在作品根目录检查剧本与资源。默认检查 `public/game/`，也可临时指定其他作品目录。

```sh
openvn inspect
openvn inspect --game-dir public/game --json
```

检查结果里可以查看场景数量及 `analysis.diagnostics`。先根据文件名和行号修复问题，再运行 `openvn dev` 验证分支和实际演出。若没有分析结果，请先查看环境检查或配置错误。

`--config` 指定另一份配置，`--output-dir` 指定报告输出位置，`--dry-run` 只检查前置条件和任务计划。
