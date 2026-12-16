---
doc_id: ENTRY-docker
title: Docker 浏览器版
kind: guide
status: active
updated: 2026-12-12
tags: [platform, docker]
---

# Docker 浏览器版

需要 Docker Compose。在项目根目录运行：

```powershell
docker compose up -d --build
```

启动后打开 http://127.0.0.1:18743。停止服务运行：

```powershell
docker compose down
```

用户设置、日志和媒体任务保存在 Docker 命名卷中。媒体处理组件随镜像提供。默认仅允许本机访问；不要将此配置直接暴露到公网。

音频创作需要另行挂载受信任的 Linux CLI 和可写模型目录；Windows 程序不能在 Linux 容器中直接使用。[音频创作与模型安装](../features/audio-studio/usage.md)
