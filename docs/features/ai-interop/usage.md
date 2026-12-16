---
doc_id: GUIDE-AI-INTEROP-USAGE
title: 连接 AI 客户端
kind: guide
status: active
updated: 2026-11-20
tags: [ai, mcp, authorization]
---

# 连接 AI 客户端

在软件“AI 助手”页复制连接信息，添加到受信任的本机 MCP 客户端并重启或重新连接。AI 可根据当前明确用户任务直接调用所有可用工具，无需在 MTools 审批、先共享文件或提供授权原话。

明确文件路径/资源编号、处理动作、目标设备和必要顺序即可；AI 只询问缺少的细节。用户要求范围之外的删除、清理、联网或发送不应执行。MCP 初始化和工具描述会提供统一提示词限制，但服务端不能验证对话，提示词不是安全隔离。

路径指运行 MCP 的电脑，Docker 路径指容器内部。原文件只读，任务结果另存；局域网分享仍限指定IP和可信明文场景。[自主调用与升级边界](authorization.md)。
