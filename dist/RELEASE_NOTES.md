# 极其桌宠 V1.1 发行说明

## 版本

- 发行版本：**V1.1**
- 插件包语义版本：**`1.1.0`**（`@local/dsh-star-pet`）
- 开发基线：**v4.43.0**（发行标签与开发线 4.x 编号相互独立）
- 适配运行环境：DeepSeek Harness **`0.4.0-rc.1`**；`engines.dsh` 声明 **`^0.4.0-rc.1`**
- GitHub 标签：`v1.1`，主仓库 <https://github.com/HKYukina/dsh-star-pet>

为不改变已经公开的下载网址，安装器继续使用稳定文件名 `dsh-star-pet-V1.0.tgz`、`dsh-star-pet-V1.0.zip`、`jiqi-star-pet-V1.0-release.zip`；实际内容与包清单版本都是 **V1.1 / 1.1.0**。旧版 V1.0.1 的标签、发行与资产保留，供仍在使用 DSH 0.3.x 的用户回退。

## 本次修复：DSH 0.4 兼容

### 1. 版本声明导致插件被拒绝加载

- **现象**：当前 DSH 升级到 `0.4.0-rc.1` 后，profile 中仍启用了 `@local/dsh-star-pet`，但插件没有正常挂载；原声明 `engines.dsh: ^0.3.0-rc.3` 无法接受 0.4。
- **修复**：以运行中的 DSH 版本为下界，改为 `^0.4.0-rc.1`。没有使用版本豁免；本版也不再声称支持 0.3.x。

### 2. 被移除的 `agent/error` 事件

- **背景**：DSH 0.4 移除了只在请求失败时派发的 `agent/error`，改为每次模型请求尝试结束都会派发的 waterfall `agent/request-finish`。
- **修复**：桌宠改监听 `agent/request-finish`，等待并原样返回下游决定，不吞掉其他监听器的重试动作，也不改变正常请求流程。
- **语义**：另一监听器返回 `{ kind: 'retry' }` 时，这次失败尝试不算终态错误；用户主动中止（`aborted`）不冒充模型错误；只有无重试动作的终态 `reason.kind === 'error'`，或下游 waterfall 自己抛错时，才通知桌宠失败并清理活动状态。

### 3. Client 关联服务键迁移

- `uiSession.sessionStatus` 改为 DSH 0.4 使用的 `uiSession:sessionStatus`。0.4 仍临时兼容旧点号键，但会在后续破坏性发布中移除；V1.1 直接迁移，不再依赖过渡层。

### 4. 工具结果的失败标记

- `monitor.js` 除原有 `data.message.isError` 外，也识别 0.4 事件信封上的 `data.error`。失败的工具不会漏记，桌宠也不会因为遗漏结束状态而卡在“正在使用工具”。

### 验证记录

- Node 语法检查：Host、Client、监视器和回归测试文件通过。
- 全量测试：**140/140 通过**。新增用例覆盖 waterfall 重试、不消费正常决定、用户中止、终态错误、下游抛错后错误继续传播，以及工具结果信封错误标记。
- `tools/validate_package.py`：通过，并新增对 0.4 事件与服务键迁移的防回退检查。
- 真实运行：在 DSH `0.4.0-rc.1` 中重新挂载后，`plugin_manager list_plugins` 显示 `include:star-pet` 为 `active` 且已启用；页面实际显示桌宠、小窝和“正在跑命令”的活动气泡。验证使用当前开发工作副本热加载，不是仅凭静态测试推断。

## 主要能力（沿用 V1.0.1）

- 桌宠活动状态、摸头/投喂/小窝、大小位置菜单、本地气泡与子代理小分身。
- 可选 BYOK AI 聊天：OpenAI Chat Completions、Google Gemini 原生 generateContent 与兼容中转；凭据和聊天记忆只在本机。
- 本地音乐库：导入、播放/暂停、上下曲、本机 Blob 播放与可拖动进度条、音量、循环模式、删除、歌名歌手与曲绘编辑。
- 独立音游窗口：选歌、随机、排序、4K 与可选 4K↔6K、Tap/Hold、逐谱面流速与时间节点、暂停/重试/结算/最高成绩。

## 发行文件

| 文件 | 用途 |
| --- | --- |
| `dsh-star-pet-V1.0.tgz` | 推荐安装器（内容 V1.1）：在 DSH「插件 → 添加插件」填本地 tgz 路径；顶层为 `package/` |
| `dsh-star-pet-V1.0.zip` | 备用安装包（内容 V1.1）：解压到含 `package.json` 的 `dsh-star-pet/` 目录，再用目录安装 |
| `jiqi-star-pet-V1.0-release.zip` | 完整发行包（内容 V1.1）：包含以上安装器、说明、校验和与 release.json |
| `安装说明.md` | 目标设备安装、校验、首次使用、卸载与数据边界 |
| `Agent写谱说明.md` | 给 Agent 的通用 `.jqmg` v2 写谱规范（安装包内也有 `docs/AGENT_CHART_AUTHORING.md`） |
| `RELEASE_NOTES.md` | 本发行说明 |
| `README.md` | 发行版简要说明 |
| `SHA256SUMS.txt` | 以上文件的 SHA-256 校验和 |
| `release.json` | 版本、基线、文件数、字节数、校验和及排除项 |

## 数据排除声明

以下内容**不在安装器或备用压缩包里**：

- 用户音乐库的音频、曲库索引、曲绘或任何已导入歌曲；包括自包含进谱面包的原曲。
- 任何 `.jqmg` 谱面、源谱 JSON、谱面统计/夹具、按用户歌曲制作的图表数据。
- 音游成绩、最高分、连击/评级记录、浏览器本地偏好。
- API Key、真实接口配置、`.env`、聊天记录/记忆、DSH 凭据、登录令牌。
- 存档点、开发测试、构建/研究工具及内部开发日志。

发行包只带通用引擎/界面代码与通用美术资源。目标设备安装后曲库从空开始；之后使用者的本机数据不会被自动放进发行包或上传。

## 校验

在发行目录用 `Get-FileHash <文件> -Algorithm SHA256` 与 `SHA256SUMS.txt`／`release.json` 对照。安装步骤、备份个人数据及故障排查见 `安装说明.md`。
