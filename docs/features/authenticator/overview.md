---
doc_id: AUTH-OVERVIEW
title: 身份验证器
kind: feature
status: active
updated: 2026-12-04
tags: [authenticator, TOTP, SVG, MCP]
---

# 身份验证器

已实现：Windows 本机离线扫描 SVG、PNG、JPEG 等二维码，导入 TOTP URI，列出账户、生成验证码、修改备注及删除账户。支持 SHA1/256/512、6/8 位、1–300 秒周期。

密钥用当前 Windows 用户 DPAPI 加密，SQLite 位于应用数据目录的 authenticator/accounts.sqlite3。列表不包含密钥，只有显式请求返回单个验证码。备份只可由原 Windows 用户解密，不作为跨机器迁移格式。原版账户 JSON 不自动迁移、不修改。

仅支持 Windows 桌面和本机源码服务，Docker 不提供此工具；MCP 面向受信任本机客户端，不是恶意客户端安全隔离。[使用说明](usage.md)。
