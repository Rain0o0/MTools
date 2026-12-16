---
doc_id: AUDIO-STUDIO-overview
title: 音频创作模块
kind: feature
status: active
feature_id: audio-studio
tool_id: audio-studio
updated: 2026-12-12
tags: [audio, media, yovoice]
---

# 音频创作模块

已实现。复用媒体队列、会话文件、产物保留与取消。统一 MCP：mtools_audio_studio__environment_v1、mtools_audio_studio__run_v1 对应 HTTP 的 environment / run。使用 media-library 的 status、cancel、read 操作获取结果。安装任务成功不生成文件。

选用独立 YoVoice CLI v0.10.0（audio.cpp v0.9.7），不加载第二个桌面或 MCP 服务，不添加 Python 推理依赖。一次生成启动一个子进程，牺牲热启动性能以隔离模型、回收显存；同一媒体队列串行执行。仅传白名单选项，任务正文与歌词经临时文件传递。模型安装限时 60 分钟，生成 15 分钟。客户端断开不等于取消；取消不会撤销已完成的模型安装。

不替代现有 Qwen、Edge 或独立 GPT-SoVITS；不导入 GPT-SoVITS 权重。不提供 MIDI、聊天、分轨、转录或任意 CLI。参见[操作说明](usage.md)。
