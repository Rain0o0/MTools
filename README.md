# MTools

MTools 是一款本地运行的工具箱，提供文本、JSON、图片、音频和视频处理，以及可信局域网单文件传输，并支持通过 MCP 连接 AI 客户端。项目面向 Windows 桌面使用，也可从源码运行或通过 Docker 在浏览器中使用。

[下载 Windows x64（3.0.0）](https://github.com/Rain0o0/MTools/releases/download/v3.0.0/MTools-v3.0.0-windows-x64.zip) · [发布说明](https://github.com/Rain0o0/MTools/releases/tag/v3.0.0) · [SHA-256 校验文件](https://github.com/Rain0o0/MTools/releases/download/v3.0.0/SHA256SUMS.txt)

## 3.0.0 新增功能

- **Windows 轻量托盘与右拖转换**：托盘可独立运行。启用右拖菜单后，按住鼠标右键拖到目标文件夹，就能转换静态图片、DOCX、PDF 或 DWG/DXF，保留原件。DOCX 转 PDF 不需要 Word；复杂版式可能重新分页。
- **图片抠图与视频切点**：图片可在本机移除背景并导出透明 PNG；视频可检测场景切换、预览切点，再挑选片段加入剪辑。两项能力都支持 MCP 调用。
- **本机媒体直接读取原件**：本机处理取消固定大小、尺寸、帧率和时长限制；浏览器上传副本仍有限额。

## 开始使用

### Windows 桌面

下载 Windows x64 ZIP，完整解压后运行 `MTools.exe`。只需要托盘时，运行 `MTools-Lightweight.exe`。要启用右拖菜单，在解压目录打开 PowerShell，执行 `.\mtools-drop-menu.ps1 Enable`，详见 [Windows 轻量入口](docs/features/platform-shell/usage.md#windows-轻量入口)。

静态图片右拖转换不需要 FFmpeg。文档转换和抠图的额外组件会在首次使用时询问是否下载，不包含在主包中。其他媒体编辑需要 FFmpeg；语音转录和配音可能需要额外模型或网络服务。

### 从源码运行

需要 Python 3.13、uv、Node.js 24 和 pnpm 11。在项目根目录运行：

```powershell
uv sync --frozen
pnpm --dir apps/web install --frozen-lockfile
pnpm --dir apps/web build
uv run --frozen mtools
```

默认启动桌面窗口。运行 `uv run --frozen mtools serve` 可使用浏览器模式，然后访问 http://127.0.0.1:8000。

### Docker

需要 Docker Compose。在项目根目录运行：

```powershell
docker compose up -d --build
```

然后打开 http://127.0.0.1:18743。停止服务运行 `docker compose down`。

## 第一步

打开 MTools 后，从工具目录搜索或选择一个工具；例如选择“JSON 格式化”，粘贴 JSON 并查看结果。媒体处理可导入文件后选择操作并导出结果。AI 客户端连接步骤见[AI 接入指南](docs/features/ai-interop/usage.md)。

更多安装和配置说明见[使用指南](docs/guides/README.md)，功能列表见[功能索引](docs/features/README.md)，版本变化见[变更日志](CHANGELOG.md)。

## 开发与版本

开发者：版本号需同步 Python、前端和锁文件；每次迭代更新变更日志、运行检查，并提交到本地 Git。

## AI 调用

受信任本机AI可按明确用户任务直接调用所有可用工具，无需软件内审批或逐文件共享。提示词不能验证真实授权，也不能隔离恶意客户端；只连接受信任客户端。[规则与升级边界](docs/features/ai-interop/authorization.md)。
