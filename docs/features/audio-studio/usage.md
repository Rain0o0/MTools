---
doc_id: AUDIO-STUDIO-usage
title: 生成配音、音效与音乐
kind: guide
status: active
feature_id: audio-studio
tool_id: audio-studio
updated: 2026-12-12
tags: [audio, media, yovoice]
---

# 生成配音、音效与音乐

1. 从 [YoVoice v0.10.0](https://github.com/leemysw/yovoice/releases/tag/v0.10.0) 选择相应平台的 **CLI**，核对校验和，完整解压到受信任的专用可写目录。源码默认仓库下 `.runtime/yovoice`，桌面发行包默认应用数据下 `yovoice`。自定义时给 Web 和 MCP 同时设置 MTOOLS_YOVOICE_HOME 为绝对目录，程序位于其根目录；Docker 需容器内兼容的 Linux CLI、可执行权限和可写 data 卷。重启 MTools。非多租户环境；服务进程共享此内核和模型库。
2. 媒体工具 → 音频创作 → 内核与模型管理。每次联网操作先勾选许可，安装适配的内核（Windows 可用 CPU 或 NVIDIA CUDA），再单独下载所选模型。内核来自 GitHub，模型默认来自 ModelScope。核对模型许可与磁盘空间；不自动下载。CLI 独占数据目录，提示忙时稍后刷新。失败时检查网络、驱动、磁盘与模型版本。
3. Kokoro 中文朗读输入“欢迎使用音频创作”；VoxCPM2 留空参考可设计音色。IndexTTS 与 CosyVoice 必选有权使用的 1–600 秒、最多 20 MB 音频。不要上传未经许可的录音。游戏音效示例 soft crystal chime，时长 3 秒。ACE-Step 留空歌词生成纯音乐。
4. 生成 WAV 后可试听、下载并对比本页前 5 版。切页后到媒体任务查看；按媒体保留期及时下载。参考音频会进入本地工作区，任务和引擎可能存储文本及记录，清理媒体记录不等于清理引擎目录。
5. MCP 示例：环境查询传 {}；已安装后 run 传 {"action":"generate","model":"kokoro-82m-q8","text":"你好"}。安装内核或模型必须明确授权并使用 allow_network=true，分别传 action=setup 与 backend，或 action=download 与 model。参考用已授权 artifact_id 和 voice_consent=true。
