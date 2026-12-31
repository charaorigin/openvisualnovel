# CHANGELOG

## v1.0.0 - 2026-12-31

+ [新增] 剧本解析：SceneParser.parse 将对白、旁白和指令解析为语句列表，保留参数、说话人和原始行号。
+ [新增] 多行剧本：sceneTextPreProcess 合并续行并插入占位注释，解析结果通过 startLine、endLine 和 isLineBreakHolder 标明每条语句的行范围。
+ [新增] 资源分析：提供资源预取回调时，解析器收集并去重场景资源，记录子场景引用。
+ [新增] 作品配置：parseConfig 和 stringifyConfig 支持在配置文本与 OpenVNConfig 之间转换。
+ [新增] 样式解析：parseScssToOpenVNStyleObj 提取类选择器样式和其他规则，返回 IOpenVNStyleObj。
+ [新增] 模块入口：提供 ES 模块、CommonJS 模块和 TypeScript 类型声明，浏览器脚本通过 openvnParser 调用解析器。
