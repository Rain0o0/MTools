---
doc_id: FEAT-lan-transfer
title: 局域网文件传输
kind: feature
status: active
updated: 2026-11-20
tags: [lan, transfer, security]
feature_id: lan-transfer
tool_id: lan-transfer
---

# 局域网文件传输

实现状态：已实现。Windows 源码浏览器与桌面共用后端，接收端无需安装软件；Docker 显示不兼容，不开放宿主文件访问。

## 边界与契约

独立工具 `lan-transfer`，私有实现位于 `tool_lan_transfer`。主应用继续绑定回环地址，临时下载监听器只绑定用户指定的本机 RFC1918 IPv4，随机端口、256 位口令，只接受指定接收 IP。不探测设备、不改防火墙、不开放目录、不执行文件或解压。

本机已认证 UI 通过 `/api/v1/tools/lan-transfer/files` 显式注册文件，得到受控 `file_id`；此界面注册接口不暴露为 MCP 操作；AI 可在 start 中传受约束的 source_path，直接复用同一注册及只读校验。只读原文件，无媒体类型和 256 MiB 限制，不复制大文件。注册时和打开文件时核对设备号、文件号、大小、修改时间；下载持有打开句柄，文件被修改后拒绝后续请求。原文件在传输过程中不得编辑。

三项统一操作位于 `/api/v1/tools/lan-transfer/operations/{operation_id}/execute`，HTTP 与 MCP 共用 ToolRuntime：

| 操作 | 输入 | 输出及副作用 |
| --- | --- | --- |
| start | file_id / source_path 二选一、bind_ip、peer_ip、ttl_minutes（1–240，默认30）、allow_unencrypted=true | LanTransfer；开放临时下载，external，非幂等 |
| status | transfer_id | LanTransfer；只读，含状态与累计发送字节 |
| stop | transfer_id | LanTransfer；关闭入口，external，可重复停止 |

下载只支持 GET/HEAD、单段 Range、If-Range 和 ETag。文件以 1 MiB 块读取，支持超过 4 GiB 的偏移；不在启动时对整个大文件计算哈希。随机口令不记日志，校验 Host、Origin 和接收 IP。单监听器最多4条并发连接，全实例最多4个活动传输；文件引用最多128条、有效24小时，过期记录在启动或下次注册时清理。到期、主动停止和应用关闭会关闭监听器与文件句柄；离开页面不会停止，当前页刷新会恢复传输编号。传输状态不持久化，应用重启后须重新分享。

文件引用保存在独立SQLite中，含本机路径，用于同一私有工作区UI与可信MCP引用；不需要逐文件共享。路径模式无需预先UI注册。start/status/stop按统一提示词规则直接调用，无软件批准、票据或单次消费机制。AI稳定使用ai:local身份；UI之间保持隔离，AI结果可由本机UI查询。下载监听器仍由创建进程持有，关闭连接/软件时清理；UI当前页不会自动列出独立MCP进程的传输。

## 安全与限制

这是用户显式开启的可信个人局域网明文单文件分享，不是远程 MTools 管理入口，也不支持公网、多用户或机密传输。每次开启必须明确接受 HTTP 明文，口令和文件可能被同网监听者看到；指定 IP 不是强身份认证。需要保密时应使用受信任加密通道，不使用本功能。详见本地开发决策记录。

`bytes_sent` 是已写入网络的累计字节（含重复下载），不证明接收端保存完成；界面不伪造完成百分比。下载完整性应由接收端确认，必要时双方自行核对 SHA-256。连接被防火墙或无线隔离阻断时需要用户处理；服务不会默默修改系统安全设置。当前无二维码、上传到接收端或设备自动发现。

## 验证

后端测试覆盖完整下载、来源互斥、路径语法、缺失文件、中文、Range续传、无效范围、Host/Origin/接收IP、会话隔离、源文件变更、停止、到期、5GiB尾部读取和HTTP/MCP直接调用。统一策略测试遍历所有可用操作，无软件审批。浏览器使用受控响应验证错误恢复、刷新与停止；实际网络数据由真实HTTP测试验证。未验证双机速度、安装包或Docker容器。

[使用方法](usage.md)

## 2.0统一信任模型

start/status/stop均无需软件审批，路径与引用模式直接调用。旧审批、防票据重放与逐文件共享流程不再适用。实际边界以[AI自主调用](../ai-interop/authorization.md)为准；接收IP、明文参数、只读和到期限制不变。
