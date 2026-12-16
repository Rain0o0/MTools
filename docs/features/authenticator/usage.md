---
doc_id: AUTH-USAGE
title: 身份验证器使用说明
kind: guide
status: active
updated: 2026-12-16
tags: [authenticator, TOTP, SVG, MCP]
---

# 身份验证器使用说明

打开身份验证器，选择最大 512 KiB 的二维码图片，填写备注后扫描并保存；也可展开手动导入，粘贴 otpauth://totp/ URI。刷新列表后可获取验证码、使用上方备注重命名或删除。旧版账户数据不自动迁移。

SVG 禁止 DTD、实体、外部资源、嵌入图像、脚本、foreignObject 和样式表；支持 path/rect 型矢量二维码。位图限制 1600 万像素。不支持 HOTP、SVGZ 和远程素材。

MCP 操作 `mtools_authenticator__manage_v1`：action=list 列出元信息；scan 传 image_base64 和可选 remark；add 传 uri；code 传 account_id；rename 传 account_id、remark；delete 传 account_id。不会返回密钥，不自动读取或导出验证码。

以 MToolsAI.exe mcp 启动 stdio 服务；AI 助手页面提供本机配置。升级后重启旧 MCP 进程并刷新工具列表。测试仅用公开测试密钥，未读取或修改旧版账户。

使用开发版启动脚本时，账户库位于项目目录下的 `.runtime/user-data/authenticator/accounts.sqlite3`。如需桌面和 MCP 共用账户库，请将两者的 `MTOOLS_AUTHENTICATOR_DATA_DIR` 设为同一私有数据目录，重新连接 MCP，并在“账户存储位置”核对路径。此配置仅影响身份验证器。
