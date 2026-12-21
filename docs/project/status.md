---
doc_id: PROJECT-STATUS
title: 项目当前状态
kind: status
status: active
updated: 2026-12-21
tags: [project, status]
---

# 项目当前状态

2.4.0 新增[音频创作](../features/audio-studio/usage.md)：按需配置本机 YoVoice CLI，复用媒体队列及 MCP，不替换现有字幕配音。

MTools 3.0.0 提供 Windows 桌面、源码浏览器、Docker 和 MCP AI 接入方式。工具覆盖文本、JSON、图片、音频和视频处理；多媒体功能依赖 FFmpeg，语音能力可能需要额外模型或网络服务。

图片编辑新增[可选抠图](../features/media-tools/usage.md#图片)：界面与 MCP 常驻，确认后才下载组件；抠图和 PNG 导出均在本机处理。

媒体工具支持直接引用和分块读取大文件；不再按固定字节数、像素、帧率或时长拦截原件，上传副本仍受单文件上限约束。

Windows x64 目录包提供[可选轻量托盘和原生右拖转换](../features/platform-shell/usage.md#windows-轻量入口)。MCP 先提供工具目录，媒体或局域网调用再启动相关服务；关闭桌面窗口会保留已接受的媒体任务直到结束。

## 使用入口

- 首次运行：查看项目根目录 [README](../../README.md)。
- 安装和配置：[使用手册](../guides/README.md)。
- 工具说明：[功能索引](../features/README.md)。
- 版本变化：[变更日志](../../CHANGELOG.md)。

## 支持范围

项目以本地单用户使用为目标。Windows 桌面为主要入口；源码服务和 Docker 提供浏览器入口。Docker 默认绑定本机回环地址，不作为公网多用户服务。不同运行方式和媒体组件要求见对应使用指南。
新增[局域网传文件](../features/lan-transfer/overview.md)：显式开放可信局域网明文单文件下载，主应用仍仅本机可访问。源码后端与浏览器流程已验证；本功能未做双机测速、桌面安装包或容器验收，Docker模式不提供该工具。

局域网传输AI输入现支持本机绝对路径source_path与文件引用二选一；按当前明确用户任务直接调用，无软件二次审批。

2.0统一移除软件审批、审批API/UI与逐文件AI共享开关；MCP初始化与工具描述提供提示词限制。仅面向受信任本机AI，不构成服务端可验证授权。

2.1 新增[身份验证器](../features/authenticator/overview.md)：Windows 离线 SVG/位图扫描、DPAPI 加密存储和 MCP 账户管理；Docker 不支持。

2.2 新增[凭据保存](../features/credential-vault/overview.md)：主密码加密库、只写导入、页面/MCP 独立解锁和加密迁移；源码后端与页面已验证，桌面安装包和 Docker 尚未专项验收。

2.3 凭据保存支持解锁后单条更新和标题/描述检索；只在解锁内存中构建索引，保留既有加密数据兼容性。
