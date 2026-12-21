MusicCardPlayer v0.1.1

- 修复 macOS Retina 及高 DPI 缩放下播放按钮定位错位到音乐卡片外侧的问题。
- 使用 `ResizeObserver` 替代全局 `pointermove` 监听以降低定位计算开销。
- 修复右键点击播放按钮时误触播放/暂停的问题。

安装：解压 ZIP，将 MusicCardPlayer 文件夹放入 CloverLoader/plugins，重载插件或重启 QQ。
