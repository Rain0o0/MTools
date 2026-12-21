---
doc_id: ENTRY-platform-shell
title: 工具箱界面
kind: guide
status: active
updated: 2026-12-21
tags: [platform, platform-shell]
feature_id: platform-shell
---

# 工具箱界面

在工具目录中搜索工具，或按分类和标签筛选。点击工具卡片进入工作区，输入内容后即可查看结果。常用工具可收藏，主题和收藏会保存在本机。

处理结果不会自动成为长期记录。需要保留时，请使用页面的复制或下载功能。桌面版在本机处理；浏览器版由运行 MTools 的电脑处理。

进入「媒体工具 → 音频创作」可选择声音、音乐和音效模型；缺少本地组件时按页面提示配置。[音频创作与模型安装](../../features/audio-studio/usage.md)

## Windows 轻量入口

- 双击独立目录包里的 `MTools-Lightweight.exe` 只打开托盘，不启动 WebView2 或媒体服务。双击托盘图标或选择「打开 MTools」启动主窗口。退出托盘不会强制关闭主窗口或取消任务，登录自启动仅应指向这个轻量入口。连续闲置一小时且无进行中的媒体任务、局域网传输或未保存编辑时，完整层自动退回托盘。
- 如需启用右拖菜单，在**固定位置**放好 Windows x64 目录包，并在该目录用 64 位 PowerShell 执行 `.\mtools-drop-menu.ps1 Enable`。按住鼠标右键把 PNG、JPEG、WebP 或 AVIF 静态图片拖入本机目标文件夹，松开后直接从原生落点菜单选择「MTools：转为 … 到这里」。无需安装 FFmpeg；只在选择转换时启动处理进程，正常完成不会弹主窗口。菜单省略相同格式；混选时跳过已经是目标格式的文件。若目标已有同名文件则自动加编号，不修改原件；虚拟文件夹和混入不支持文件的选择不显示菜单。
- 文档也可右拖：DWG、DXF、DOCX 转 PDF；PDF 逐页转 PNG 或转为可编辑 DOCX。批量选择只提供每份文件都支持的目标格式。同名输出自动编号，原件保持不变。
- DOCX 转 PDF 统一用独立 LibreOffice 转换组件，首次确认后下载约 376 MB，不需要安装 Word；源文件不修改。默认不导出修订删除文本、批注或嵌入原件。字体和版式不保证与 Word 导出完全相同。
- 需要 Filee 的文档选项首次点击才征求同意下载 [Filee 官方便携包](https://github.com/KnifeLemon/Filee/releases/tag/v2.7.0)（约 180 MB），校验 SHA-256 后放到当前用户的 MTools 可选组件目录。转换只运行其 CLI，不启动 Filee 界面或常驻进程，也不上传文档。旧版 DOC 和扫描件 OCR 不在这个入口的验收范围；转可编辑 Word 可能改变 PDF 原排版。
- 移动或升级目录包前先在旧包执行 `.\mtools-drop-menu.ps1 Disable`，再按需从新包启用；不要用修改 Windows 全局右键样式的方式让它出现。已加载的扩展可能要等资源管理器退出才释放旧 DLL。
- AI 继续用 `MToolsAI.exe mcp`。查询工具列表不会启动媒体工作区或局域网服务；调用相关工具时才初始化，模型仍按需安装和加载。关闭桌面窗口不会中止已接受的媒体任务，后台进程在任务完成后退出。
