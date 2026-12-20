# CloverNT MusicCardPlayer

CloverNT 音乐分享卡片直接播放插件，使用 TypeScript 编写。

- 鼠标悬停到聊天中的音乐分享卡片时，右上角显示播放/暂停按钮。
- 点击即可在卡片下方展开播放器直接在线播放，支持播放/暂停、进度拖动、静音与关闭动画。
- 对应卡片滚出可视区域时，播放器自动切换为右下角悬浮模式，并支持拖动标题栏调整位置。
- 支持加载/缓冲超时提示与播放失败提示，插件卸载时自动清理监听与音频资源。

## 安装

从 [Releases](https://github.com/greepar/CloverNT-MusicCardPlayer/releases) 下载 `MusicCardPlayer-v0.1.0.zip`，解压后将 `MusicCardPlayer` 文件夹放入 CloverLoader 的 `plugins/` 目录，在插件管理中加载或重启 QQ。

需要已安装并启用 CloverCore（桌面端）。无需开启远程调试，也无需配置访问令牌。

## 支持范围

支持包含 `arkElement.bytesData` 且 `meta.music.musicUrl` 为 HTTP(S) 直链的音乐分享卡片。若音频地址过期或服务器拒绝访问，会提示播放失败。

聊天 DOM 与 Vue 消息组件发生变化时，按钮定位或解析逻辑可能需要适配。

## 构建

需要 Node.js 22+、npm 和 Python 3：

```sh
npm ci
npm run package
```

产物位于 `release/`。安装包中的 `MusicCardPlayer/` 目录包含 JS 入口、清单及许可证。
推送 `v*` 标签后，GitHub Actions 会构建安装包、生成 SHA-256 校验文件并发布 Release。

## 许可证

GPL-3.0-only，见 [LICENSE](LICENSE)。

基于 [CloverNT 插件接口](https://clovernt.github.io/docs/core/plugins) 开发。
