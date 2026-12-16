---
doc_id: FEATURE-credential-vault-usage
title: 凭据保存使用说明
kind: feature
status: active
updated: 2026-12-04
tags: [credentials, security, mcp]
---

# 凭据保存使用说明

1. 打开工具目录中的「凭据保存」，首次展开「首次使用：创建或恢复凭据库」并设置至少 12 位主密码，建议随机长密码。忘记密码无法恢复。
2. 新增标题、描述、凭据文本或文件/图片，可选有效期；不设置表示永久。新增无需解锁，不能据此查看已有记录。
3. 输入主密码解锁，一次输入可在本页查看和导出，15 分钟后重新输入；离开页面发送锁定请求，异常断网时最迟在服务端会话到期失效。
4. 解锁后通过「检索标题 / 描述」按标题或账户子串筛选，支持中英文、大小写/全半角归一化，每页 50 条，显示总数和上一页/下一页。锁定时检索不可用；凭据正文不参与检索。
5. 点击对应条目的「编辑条目」修改标题、描述或有效期，在弹出的二级窗口中「保存更新」。默认保留原文本/附件；勾选「替换凭据内容」可输入新文本，选择文件可替换附件。不重复输入主密码，ID 与入库时间保持不变。取消编辑不写入。
6. 总览显示 ID、入库/更新时间、有效期，已过期标记 ❌️；「查看凭据」显示正文或下载附件，不直接执行附件。
7. 点击「导出加密迁移文件」，将 `.mtools-vault` 文件转到另一设备。在使用同版本或支持 v1 格式的 MTools 空数据目录中选择文件、输入原主密码恢复。已有库不会被覆盖，不支持合并恢复。

不设附件大小、正文长度、库容量、凭据条数和迁移文件大小上限；实际容量受设备内存、磁盘资源影响。当前整文件 Base64/整库 JSON，尚非流式大文件存储。迁移文件不是明文备份，应与主密码分开保管。锁定后已下载到设备的文件不会自动加密或删除。

## MCP / HTTP

MCP 发现工具 `credential-vault/manage`（实际名称以 tools/list 为准），HTTP 为 `POST /api/v1/tools/credential-vault/operations/manage/execute`，请求 `{ "contract_version": 1, "parameters": { "action": "status" } }`。

- `create`：password 设置主密码；`unlock`：password 获取独立 token；`lock`：token 锁定本会话。
- `add`：record 包含 title、description、kind（text/file/image）、content（文件使用 Base64）、filename、expires_at。服务端生成 id 和时间。
- `list`：token、query（可选标题/描述子串）、offset 分页（每页 50），返回 items、total、next_offset，正文为空。
- `read`/`delete`：token、record_id；`update`：另带 record 替换，保留原 ID/入库时间；preserve_content=true 时忽略 record 中的 content/kind/filename，原文本/附件保持不变。
- `export`：token，返回加密 bundle；`restore`：空库提供 bundle 和原 password。

AI 必须独立取得同一主密码，不能使用人工页面解锁。不要让 AI 从配置或其他文件自动搜寻密码，不要将真实主密码填入示例、日志或测试。只写导入无密码是设计行为，不意味着读取可绕过密码。

界面按主密码访问、新增凭据及解锁后的凭据总览分区；桌面为双栏卡片，窄屏自动堆叠。右上角显示当前锁定状态，安全规则与原版一致。

## 重启后找不到原库

正常重启会锁定，不删除数据。已有库应显示「解锁凭据库」，用原主密码进入；解锁入口始终可见，不依赖状态探测；状态异常也可用原主密码尝试解锁。创建/恢复为单独折叠入口，已有凭据不要另建新库。开发版通过根目录「启动开发版」入口固定使用项目内 `.runtime/credential-vault-data` 的凭据库；本机 MCP 同样显式配置此目录，修改配置后已有 MCP 连接需重连。高级配置 `MTOOLS_CREDENTIAL_VAULT_DATA_DIR` 指定工具的数据根目录，优先于全局 `MTOOLS_DATA_DIR`，实际文件在其 `credential-vault/vault.json` 下；未配置时仍跟随全局数据目录。不会自动扫描、搬迁或覆盖其他库。

Windows 商店版 Codex 的子进程可能将 LocalAppData 重定向到包的 LocalCache；同一个显示路径不等于与资源管理器启动的程序共用物理目录。开发入口因此使用项目内显式目录。已有密文备份应保留，不要因另一个启动方式提示无库就创建新库。

## 键盘与条目操作

主密码框按 Enter 解锁；新增/编辑表单中的单行输入按 Enter 提交，多行描述和凭据文本中的 Enter 仍为换行。编辑窗口打开后聚焦标题，Escape 或「取消编辑」关闭且不写入，保存成功后回到列表。请求期间不重复提交。查看凭据在对应条目内展开并滚动到可见位置，关闭详情、锁定或会话到期后清除显示；附件仍仅鉴权后下载，不直接执行。
