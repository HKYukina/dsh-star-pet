# 极其桌宠 · Jiqi Star Pet

**DeepSeek Harness（DSH）的桌面宠物、本地音乐库与独立 4K／6K 音游插件。**  
紫发猫耳星少女「极其」会跟着 Agent 的工作状态换姿势，也可以摸头、投喂、收进小窝、聊天和陪你打歌。

> 发行标签：**V1.1**　插件包语义版本：`1.1.0`　开发基线：**v4.43.0**  
> 适配运行环境：**DeepSeek Harness `0.4.0-rc.1`**，`engines.dsh = ^0.4.0-rc.1`  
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

## V1.1 兼容性修复

V1.0.1 在 DSH 升级到 `0.4.0-rc.1` 后会被版本门槛拒绝，且使用了已经移除或计划迁移的接口。V1.1 的修改：

- `engines.dsh` 从 `^0.3.0-rc.3` 改为 **`^0.4.0-rc.1`**；不是版本豁免，不再声明支持 0.3.x。仍在使用旧 DSH 的用户可安装保留的 [V1.0.1](https://github.com/HKYukina/dsh-star-pet/releases/tag/v1.0.1)。
- Host 不再监听已移除的 `agent/error`，改为观察 waterfall **`agent/request-finish`**。桌宠原样返回下游决定：其他监听器要求重试时不误报，用户中止不当作模型错误，只有终态错误或下游 waterfall 抛错才通知失败。
- Client 注入键从 `uiSession.sessionStatus` 迁移到 0.4 的 **`uiSession:sessionStatus`**，不依赖将来会移除的临时兼容层。
- 工具结果同时检查 `data.message.isError` 与 0.4 事件信封的 `data.error`，失败工具不会漏记或久卡动作状态。

验证：Node 语法检查、插件校验器与全量 **140/140** 自动测试通过，新增 waterfall 重试／中止／终态错误／抛错和工具信封错误回归。实际在 DSH `0.4.0-rc.1` 中重新加载后，插件行为 `active`，页面正常显示桌宠、小窝与当前命令气泡。

## 添加到 DSH 索引并安装

索引地址（GitHub Pages 静态 JSON，无登录、无重定向）：

```text
https://hkyukina.github.io/dsh-star-pet/dsh-index.json
```

备用原始地址：`https://raw.githubusercontent.com/HKYukina/dsh-star-pet/main/dsh-index.json`；源码中的 [`dsh-index.json`](dsh-index.json) 与图标位于 `icons/star-pet.png`。

1. 先使用 DSH `^0.4.0-rc.1`。在 DSH 打开 **插件**，在「实验性插件」中启用 **Custom plugin indexes／自定义插件索引**。
2. 打开 **发现／Discover → 添加索引源**，粘贴上面的索引地址。
3. 搜索 **极其桌宠**（或 `dsh-star-pet`），核对来源是 `HKYukina/dsh-star-pet`，按 DSH 的确认提示安装。
4. 安装后确认「极其桌宠」已启用；需要时重启 DSH。

索引当前推荐版本是 **`1.1.0`**，通过 GitHub Git 源固定在发布提交，包目录为 `src/`，声明 `engines.dsh = ^0.4.0-rc.1`。旧的 `1.0.1` 与 `1.0.0` 版本记录保留，供旧 DSH 回退。

### 手动安装

1. 下载 [`dist/dsh-star-pet-V1.0.tgz`](dist/dsh-star-pet-V1.0.tgz)（或解压完整发行包）。
2. 在 DSH **插件 → 添加插件** 中选择 tgz；备用方式是解压 [`dist/dsh-star-pet-V1.0.zip`](dist/dsh-star-pet-V1.0.zip) 后选择含 `package.json` 的目录。
3. 详细步骤、故障排查与校验见 [`安装说明.md`](dist/安装说明.md)。

下载网址保持不变：`dist/` 与 Release 资产继续沿用稳定文件名 `V1.0`，内容均已更新为 **V1.1 / 包语义版本 1.1.0**。也可以用稳定入口：

```text
https://github.com/HKYukina/dsh-star-pet/releases/latest/download/dsh-star-pet-V1.0.tgz
```

详细校验值见 [`dist/SHA256SUMS.txt`](dist/SHA256SUMS.txt)、[`dist/README.md`](dist/README.md) 与完整发行包里的 `release.json`。

## 功能

- **桌宠**：跟随读文件、写代码、跑命令、思考等活动切换姿势；摸头、点头、投喂小鱼干、收进小窝、拖动与大小设置。
- **可选 BYOK AI 聊天**：支持 OpenAI Chat Completions 兼容接口（含多数中转站）、Google Gemini 原生 `generateContent` 和兼容原生 Gemini 的中转地址；使用者自行填写 API Key、接口与模型，配置和记忆保存在自己的 DSH 凭据存储，不在发行包中。
- **本地音乐库**：导入本机音频、播放／暂停、上下曲、拖动进度、音量、循环模式、封面及歌名歌手编辑。本机路由音频先读入 `Blob` 再交给音频元素，解决渐进式媒体地址 `seekable` 为空导致进度条弹回的问题。
- **独立音游窗口**：歌曲列表、封面、难度、历史最高成绩、排序、随机选歌、4K 与可选 4K↔6K 混合轨、Tap／Hold、流速与逐谱面系数曲线、暂停／重试／结算。
- **面向谱面作者与 Agent 的规范**：[`Agent写谱说明.md`](dist/Agent写谱说明.md) 说明 `.jqmg` v2、Tap／Hold、6K、分层流速、校验和导入方式。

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
