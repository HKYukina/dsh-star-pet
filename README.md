# 极其桌宠 · Jiqi Star Pet

**DeepSeek Harness（DSH）的桌面宠物、本地音乐库与独立 4K／6K 音游插件。**  
紫发猫耳星少女「极其」会跟着 Agent 的工作状态换姿势，也可以摸头、投喂、收进小窝、聊天和陪你打歌。

> 发行标签：**V1.0.1**　插件包语义版本：`1.0.1`　开发基线：**v4.42.0**  
> 维护账号：[HKYukina](https://github.com/HKYukina)  
> DSH 插件索引：**[hkyukina.github.io/dsh-star-pet/dsh-index.json](https://hkyukina.github.io/dsh-star-pet/dsh-index.json)**

![极其桌宠预览](src/docs/preview.png)

## 这个仓库包含什么

- **完整可运行源码**：[`src/`](src) 是清理后的 DSH 插件运行源码，纯 ESM／CommonJS，无 npm 第三方依赖。
- **可直接安装的成品**：[`dist/`](dist) 含 DSH 推荐安装器 `.tgz`、备用目录安装 `.zip` 和完整发行压缩包。
- **DSH 插件索引**：[`dsh-index.json`](dsh-index.json) 是 format 1 插件市场索引；图标在 [`icons/`](icons)。

### 隐私与内容边界

本仓库**不包含**谱面 `.jqmg`、本地歌曲音频、个人音乐库 `library.json`、音游成绩 `scores.json`、最高分记录、API Key、聊天记录、浏览器 profile、DSH 凭据或开发者存档。安装包打开后曲库、谱面与成绩为空，由使用者在本机自行导入和创建。

需要谱面文件、曲包或原曲的，请去独立的谱面 DLC 仓库：[**HKYukina/jiqi-star-pet-charts-dlc**](https://github.com/HKYukina/jiqi-star-pet-charts-dlc)。它不是本仓库的一部分，也不属于 MIT 软件授权范围。

## 添加到 DSH 索引并安装

索引地址（GitHub Pages 静态 JSON，无登录、无重定向）：

```text
https://hkyukina.github.io/dsh-star-pet/dsh-index.json
```

备用原始地址：`https://raw.githubusercontent.com/HKYukina/dsh-star-pet/main/dsh-index.json`；源码中的 [`dsh-index.json`](dsh-index.json) 与图标位于 `icons/star-pet.png`。

1. 在 DSH 打开 **插件**，在「实验性插件」中启用 **Custom plugin indexes／自定义插件索引**。
2. 打开 **发现／Discover → 添加索引源**，粘贴上面的索引地址。
3. 搜索 **极其桌宠**（或 `dsh-star-pet`），核对来源是 `HKYukina/dsh-star-pet`，按 DSH 的确认提示安装。
4. 安装后确认「极其桌宠」已启用；需要时重启 DSH。

索引里的版本是 `1.0.1`，通过 GitHub Git 源固定在发布提交，包目录为 `src/`，声明 `engines.dsh = ^0.3.0-rc.3`。

### 手动安装

1. 下载 [`dist/dsh-star-pet-V1.0.tgz`](dist/dsh-star-pet-V1.0.tgz)（或解压完整发行包）。
2. 在 DSH **插件 → 添加插件** 中选择 tgz；备用方式是解压 [`dist/dsh-star-pet-V1.0.zip`](dist/dsh-star-pet-V1.0.zip) 后选择含 `package.json` 的目录。
3. 详细步骤、故障排查与校验见 [`安装说明.md`](dist/安装说明.md)。

下载网址保持不变：`dist/` 中的安装器沿用稳定文件名 `V1.0`，内容均已更新为 **V1.0.1 / 包语义版本 1.0.1**；详细校验值见 [`dist/README.md`](dist/README.md)。

## 功能

- **桌宠**：跟随读文件、写代码、跑命令、思考等活动切换姿势；摸头、点头、投喂小鱼干、收进小窝、拖动与大小设置。
- **可选 BYOK AI 聊天**：支持 OpenAI Chat Completions 兼容接口（含多数中转站）、Google Gemini 原生 `generateContent` 和兼容原生 Gemini 的中转地址；使用者自行填写 API Key、接口与模型，配置和记忆保存在自己的 DSH 凭据存储，不在发行包中。
- **本地音乐库**：导入本机音频、播放／暂停、上下曲、拖动进度、音量、循环模式、封面及歌名歌手编辑。所有本机路由音频先读入 `Blob` 再交给音频元素，解决渐进式桥地址 `seekable` 为空导致进度条弹回的问题。
- **独立音游窗口**：歌曲列表、封面、难度、历史最高成绩、排序、随机选歌、4K 与可选 4K↔6K 混合轨、Tap／Hold、流速与逐谱面系数曲线、暂停／重试／结算。
- **面向谱面作者与 Agent 的规范**：[`Agent写谱说明.md`](dist/Agent写谱说明.md) 说明 `.jqmg` v2、Tap／Hold、6K、分层流速、校验和导入方式。

## V1.0.1 / v4.42.0 更新摘要

- **Google Gemini 原生协议**：接口协议可选自动识别、OpenAI 兼容或 Google Gemini。Google AI Studio 的 `AIza…` Key 可使用 `https://generativelanguage.googleapis.com/v1beta` 与 `gemini-2.5-flash` 等模型；原生请求使用 `x-goog-api-key`，Key 不进 URL，思考片段不会混进回复，旧 DeepSeek／OpenAI 设置与记忆延续不变。
- **中转站 API**：提供 OpenAI `/chat/completions` 兼容接口的中转站，填其地址、Key、模型名即可（通常自动识别）；原生支持 Gemini `generateContent` 且接受 `x-goog-api-key` 的中转站请手动选 Gemini 协议。仅支持其他私有协议的接口暂不支持。
- **发行**：GitHub 主仓库升级到 V1.0.1；沿用的 tgz、备用 zip、完整发行 zip 与 DSH 索引 URL 全部不变，只替换内容与版本。DLC 仓库不在此次更新范围。
- 选定曲目先经本地 `Blob` 播放，五首运行曲目及所有未来导入曲目可正常拖动进度。
- 可选难度字段 `firstPerfectStartsAudio:true`：预演后音频保持暂停，第一个实际音符得到 Critical Perfect／Perfect 时从对应谱面位置开歌；空按、Far、LOST 不触发，含暂停、重试与漏击兜底。
- 慢开头 `previewNotesDuringCountdown:true` 只用实际流速积分缩短预演墙钟时间，音符仍以原速下落；倒计时末帧位置与原谱面在音频起点处一致。
- 修复预演计时器误引用局部变量造成的冻结；实机验证了移动、失手续播和桌宠暂停。
- 具体变更与哈希见 [`dist/RELEASE_NOTES.md`](dist/RELEASE_NOTES.md) 和 [`dist/SHA256SUMS.txt`](dist/SHA256SUMS.txt)。

## 仓库结构

```text
src/
  package.json / index.js / monitor.js / music-library.js / client.js
  rhythm-window-host.js / rhythm-window.html / rhythm-window.js
  rhythm-six-lane.cjs / rhythm-flow.cjs / rhythm-picker-sort.cjs
  assets/ docs/ locale/ icon.png
dist/
  dsh-star-pet-V1.0.tgz / dsh-star-pet-V1.0.zip
  jiqi-star-pet-V1.0-release.zip
  README.md / RELEASE_NOTES.md / 安装说明.md / Agent写谱说明.md / SHA256SUMS.txt
dsh-index.json
icons/
README.md / LICENSE / NOTICE.md / .gitignore
```

## 作者与许可

软件原创代码及原创文档采用 [MIT License](LICENSE)。角色立绘、游戏界面素材等第三方内容不在 MIT 范围内，详见 [NOTICE.md](NOTICE.md)。谱面 DLC 及内嵌的原曲、曲绘另行说明，不随本仓库分发。

贡献与问题请使用 GitHub Issues。若权利人认为仓库中内容侵犯权利，请通过 Issue 联系维护者处理。
