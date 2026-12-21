# 极其桌宠 V1.0 · Agent 写谱说明

这份说明给负责为「极其桌宠」写本地音游谱面的 Agent。发行包本身**不含任何歌曲、谱面或成绩**；你要在用户本机读取用户自己的曲库／音频，生成新的 `.jqmg`，验证后再交给用户导入。

## 0. 先记住这些边界

- 一首歌的一个完整谱面包叫 **`.jqmg`（formatVersion 2）**，一个文件可含该歌最多 4 个难度；它不是源音频，也不是游戏设置。
- 不要修改或清理 `rhythm-window/scores.json`、`rhythm-window/edge-profile`、DSH 凭据存储、插件安装目录里的代码；写谱只产出新的 `.jqmg` 或明确被用户要求替换的 `.jqmg`。
- 不要上传歌曲、音频、谱面或用户数据到网络。V1.0 的写谱、验证、导入全部可在本机完成。
- 改已有谱前先备份或读入全部难度再一起重新编码；同一 `trackId` 重新导入会整包替换，不是只替换其中一个难度。
- 当前 V1.0 引擎是通用的：4K、可选的 4K↔6K 混合轨、Tap、Hold、逐谱面流速系数与时间节点都在游戏里。不要靠改游戏源码来“实现”某个谱面的节奏；用谱面字段表达。

## 1. 用户数据在哪里

Windows 默认根目录是 `%USERPROFILE%\.dsh\star-pet\`；若设置了 `DSH_HOME`，用 `%DSH_HOME%\star-pet\`。插件代码里的 Node 可通过 `music-library.js` 的 `musicLibraryDirectory()` 或运行时 `music.directory` 获取，别在代码里假设固定盘符。

```text
<star-pet 根目录>/
  music/
    library.json              ← 用户导入的音频索引；这里只读，不要直接手改
    <trackId>.<ext>           ← 用户原始音频
    artworks/<trackId>.<ext>  ← 可选手工曲绘
    charts/<歌名>.jqmg        ← 导入后的完整谱面包
    chart-audio/              ← 自包含谱面包解出的隔离音频
  rhythm-window/
    scores.json               ← 用户成绩，不读不写（除非用户明确要求管理成绩）
    edge-profile/             ← 浏览器本地存储
```

- `music/library.json` 的 `tracks[].id` 是既有音频的 `trackId`。`name` 是原文件名，`title` / `artist` 可能是用户手动修改的展示信息。
- 若给**既有音乐库音频**写谱：`trackId` 必须严格等于该条的 `id`，谱面包通常**不带 `audio`**，运行时使用音乐库里对应的音频。
- 若要从头交付**自带原曲的自包含谱面包**：可带可选 `audio` 字段；导入后它列在谱面/选歌里，但解到 `music/chart-audio/`，不写进 `library.json`，也不覆盖用户音乐库的音频。是否允许打包用户提供的音乐由用户决定。

## 2. 推荐流程：用运行时自己的编码器

不要手算出错的 `songStamp` 或漏掉规范化字段。推荐在目标机用随插件安装的 `music-library.js`（纯 ESM，Node 可直接 import；也可从安装目录找到它）：

```js
import { readFileSync, writeFileSync } from 'node:fs'
import { encodeJqmg, decodeJqmg, songStampForTrack, MusicLibraryError } from './music-library.js'

// trackId 必须来自用户音乐库的 library.json（或你为自包含歌曲新定一个稳定 id）
const trackId = '<用户音乐库里的现有 trackId>'
const bundleInput = {
  trackId,
  title: 'Example Song',
  artist: 'Example Artist',
  // jacket: 'data:image/webp;base64,...', // 可选：方形曲绘 data URL
  // audio: { name: 'Example Song.mp3', ext: '.mp3', mime: 'audio/mpeg', data: '<canonical base64>' }, // 可选，用于自包含
  charts: [
    {
      difficulty: 'ABY',
      level: '10+', internalLevel: 10.1,
      columns: 4, offset: 0, bpm: 180, durationSec: 60,
      flowSpeed: 1,
      notes: [
        { time: 2.0, lane: 0 },
        { time: 2.5, lane: 1 },
        { time: 3.0, lane: 3, type: 'hold', duration: 0.75 },
        { time: 4.25, lane: 2 },
      ],
    },
  ],
}
const text = encodeJqmg(bundleInput)       // 自动补 format/formatVersion/songStamp 并校验
writeFileSync('Example Song.jqmg', text, 'utf8')
const checked = decodeJqmg(text)            // 写完后立刻再解码，发现校验问题就修
console.log(songStampForTrack(trackId), checked.charts[0].notes.length)
```

安装版里 `music-library.js` 位于插件包根目录，和 `package.json`、`index.js` 同级。若找不到该模块，也可以照着本说明手写 JSON，但 `songStamp` 必须正确：

```text
songStamp = "sps-" + sha256("star-pet:4k:song:" + trackId) 的前 24 位小写十六进制
trackId   = ^[a-z0-9-]{4,100}$
```

谱面元数据来自用户给的曲名/曲师，不要凭空改用户的歌名或封面。运行时的曲库手工编辑只覆盖“显示信息”，不会改写 `.jqmg`。

## 3. `.jqmg` v2 的规范结构

顶层由 `encodeJqmg` 生成：

```json
{
  "format": "jqmg", "formatVersion": 2, "version": 1, "game": "star-pet-4k",
  "trackId": "your-track-id",
  "songStamp": "sps-…24位…",
  "title": "Example Song", "artist": "Example Artist",
  "jacket": "可选 data:image/webp|png|jpeg;base64,…",
  "audio": { "name": "Example Song.mp3", "ext": ".mp3", "mime": "audio/mpeg", "data": "标准 base64，不含 data URL 前缀" },
  "charts": [ "见下面每个 chart；按 LUM→STE→ABY→BYD 排列，缺某难度可省略" ]
}
```

### 3.1 每个 `charts[]` 的字段

| 字段 | 要求 |
| --- | --- |
| `difficulty` | 取 `LUM`、`STE`、`ABY`、`BYD` 之一最稳妥；大小写不敏感，规范成大写，格式 `^[A-Z0-9_-]{2,16}$`。同包不可重复。 |
| `level` | 表定数。整数1–99，或带加号的字符串如 `"8+"`、`"10+"`、`"11+"`（`^\d{1,2}\+$`）。UI显示这个。 |
| `internalLevel` | 可选里定数，>0 且保留 ≤2 位小数、夹在1–99。不要把它当表定数展示。 |
| `columns` | 只能是 `4` 或 `6`。 |
| `offset` | 可选谱面同步偏移，单位**秒**，夹在 **−2 到 +2**；正数把谱面时间轴相对音频后移。它和游戏设置里玩家的“判定延迟/游戏流速”完全不同。 |
| `bpm` | 可选正数，仅元数据/工具参考，不用于时钟；判定以秒和音频为准。 |
| `durationSec` | 可选正数；标明歌曲长度。 |
| `flowSpeed` | 谱面基础流速系数 n，实数严格 `0<n<16`，默认1；规范输出总带这个字段。 |
| `flowSpeedNodes` | 可选逐时间系数表，见第6节；无节点可省略。 |
| `previewNotesDuringCountdown` | 可选布尔，只有 `true` 才写入。允许正式播放前3秒预演里可见下落音符；不加默认不预演。与 `firstPerfectStartsAudio` 同用时，预演结束后音符继续实时下落，音频仍等首个 Perfect 级判定。 |
| `firstPerfectStartsAudio` | 可选布尔，只有 `true` 才写入。手动开歌：倒计时／预演结束后音频保持暂停，谱面按真实时间继续；第一个实际音符打出 Critical Perfect 或 Perfect 时，从该判定对应的音频位置开始播放。空按、Far、LOST不触发。PRAGMATISM 启用；不写表示旧版自动开歌。 |
| `notes` | 1–20000 个音符；每个时间四舍五入到毫秒，按 `time` 再按 `lane` 排序。 |
| `trackTransitions` | 仅 `columns:6` 必须显式给出非空表（1–32项）；4K谱不写或空表。见第7节。 |

### 3.2 Tap 与 Hold

- **Tap**：`{ "time": 秒, "lane": 0..columns-1 }`；也接受 `type:"tap"`，但规范输出会省略。`time` 是有限数、`0 ≤ time ≤ 3600`，四舍五入到毫秒。
- **Hold**：`{ "time": 秒, "lane": …, "type": "hold", "duration": 秒 }`。`duration` 是有限数、`0.001 ≤ duration ≤ 30`，同样到毫秒；`time+duration` 不得超过3600；四舍五入后也不能变0。
- 同一毫秒同一 `lane` 不能有重音；不同 `lane` 同一时刻可成双押/多押。
- **同轨占用**：一个 Hold 从 `time` 到头后的 `time+duration` 占用该轨，期间不可再放同轨 Tap/Hold。下一个同轨音符 `time` 恰好等于尾是合法边界，但可玩性上建议留至少一个音符格子的休止（游戏没有尾判，但同轨立即接Tap手感很挤）。其他轨可照常配Tap/Hold。
- 没有“尾判”或“松手判定”：Hold 头与内部密度点才有判定，按住到最后一个点之后松手没有惩罚。内部每100ms有一个仅Critical Perfect的密度点，且只生成 +160ms 宽限严格早于尾部的时间点，不产生尾后 LOST。不要把每个密度点手写成 Tap。
- 判定：Tap命中窗为 Critical Perfect ±40ms、Perfect ±80ms、Far ±160ms，超时 LOST；Hold头/内部密度只判 Critical Perfect 或 LOST（±160ms内才算CP）。写谱时不要用远小于播放帧率的音同时塞到同一轨，也不要靠延迟判定掩盖谱面错误。

## 4. 曲绘 `jacket` 与自带音频 `audio`

- `jacket`：顶层可选，必须是 `data:image/webp;base64,…`、`data:image/png;base64,…` 或 `data:image/jpeg;base64,…`，字符数最多2,000,000；不支持SVG/URL。建议像音乐库手动上传那样做成512×512 WebP，整个方形图保留，别拉伸。没有就省略，界面会显示♪。
- `audio`：顶层可选；对象 `{ name, ext, mime, data }`。`ext` 必须是音乐库允许的音频扩展名之一（`.mp3 .wav .ogg .opus .m4a .aac .flac .webm .aiff .wma` 等），`mime` 要匹配，`name` 扩展名要一致；`data` 是无换行、标准padding的纯base64，解码必须能精确还原，1字节到100MB。最终整个 `.jqmg` 不超过150MB。建议直接对原音频 `readFileSync(path).toString('base64')`，不要带 `data:audio/...` 前缀。
- **有 `audio`**：自包含包导入后无需已有音乐库track；运行时会校验/解出到 `music/chart-audio/<trackId>-<sha256(纯base64文本)前16位><ext>`，只在选歌界面作为该谱面自己的隔离音频，不写入用户音乐库 `library.json`。同一个 trackId 重新导入会替换该 id 的谱面包。
- **没有 `audio`**：`trackId` 必须是用户音乐库中已有音频的id，否则导入报 `unknown_track`。不要为了写谱复制或重命名用户的音频库文件。

## 5. 键位、4K 与 6K 混合轨

- `columns:4`：`lane 0=D, 1=F, 2=J, 3=K`。
- `columns:6`：引擎坐标顺序 `0=D, 1=F, 2=J, 3=K, 4=S, 5=L`；其中S/L是外侧轨，D/F/J/K是内侧四轨。
- 六轨谱必须显式带 `trackTransitions`，数组1–32项，每项 `{ "time": 秒, "to": 4|6, "duration": 秒 }`。初始宽度是4；每次 `to` 必须切换到与当前不同的宽度，即严格4→6→4→6…交替。`time`/`duration` 有限正数（duration>0且≤60）；下一项 `time` 要严格大于上一项结束 `time+duration`（不重叠），最后结束不得>3600。
- 转轨是线性渐变；期间6K外轨的音符请根据可玩性谨慎安排。普通4K谱不要带 `trackTransitions`。6K混合轨不需要另写代码或资源，游戏内置。

## 6. 谱面流速：游戏流速 × 谱面系数 n(t)

玩家在设置里调的滑条是**游戏流速 `g`**（1.0–6.5，默认5，存在玩家本地偏好里），不是谱面数据。每个难度的谱面有独立系数 **`n(t)`**，游戏实际下落速度：

```text
v(t) = g × n(t)
```

- **`flowSpeed`**：基线系数，实数严格 `0<n<16`，默认/现行常规=1；规范输出到≤6位小数。不要写成字符串、0、负数、16或更大。
- **`flowSpeedNodes`**：可选数组，最多256项，用来按歌曲时间节点调整系数。每项 `{ "time": 秒, "coefficient": 新系数 }`；`time` 与 `notes[].time` 是同一时间轴（运行时 `now = audio.currentTime − chart.offset`），范围0–3600、规范到毫秒；`coefficient` 实数严格 `0<系数<16`、≤6位小数。节点必须**严格递增**，不可重复/倒序。从该节点时间（含）起改用新系数，直到下一节点；节点之前用 `flowSpeed`；`time:0`可立即覆盖。是**阶跃**不是渐变插值。
- 引擎用累计积分 `F(t)=∫₀ᵗ n(τ)dτ`。音符在 `T` 命中，当前歌曲时间 `now` 时已走轨道比例 `r=(g/2)×(F(T)−F(now))`；r=0到判定线，r=1到可视顶部，r>1不显示，命中后r<0向线下。Hold可视长度按 `∫T^(T+duration)n`，所以变系数时**位置连续、不会跳帧瞬移**，只是瞬时速度改变；判定仍严格按原音符时间。
- 常量n=1时就是通常的 `下落时间=2/g` 秒，`g=5`→0.40秒。n=2、g=5则0.20秒；n=0.5则0.80秒。写SV/变速谱只需改系数或节点，别改游戏代码或玩家设置。
- **瞬变/停留SV谱**也可用合法的高系数节点实现；注意系数是严格小于16的实数，不能用0或负数。节点数量克制、避免无意义每个毫秒刷点；快速段后记得恢复合理系数。判定窗和音频不起因SV改变。

### 6.1 首个 Perfect 级判定手动开歌 `firstPerfectStartsAudio`

- 该字段默认关闭；只有 `true` 才启用，规范化输出只在 true 时写入。常规谱面不需要它。
- 启用后，正常倒计时（以及 `previewNotesDuringCountdown:true` 的预演）仍先走完；到原本应自动播放的时刻，音频继续停在本机 `<audio>` 的0秒，音符和判定改用一个**真实单调时钟**从 `-offset` 继续前进。预演最后一帧与等待第一键的第一帧使用同一时间轴，没有冻结或重新计秒。
- **慢开头预演**：`previewNotesDuringCountdown:true`（最多三秒）会检查首个音符在 `now=-offset` 时是否已可见。若因开头流速慢，按真实速度从 `now=-offset−durationSec` 起跑时首音尚在屏幕上方，则用实际流速积分反求首音恰好到顶边的时间，并**只缩短预演墙钟时长**到从该顶点到下个判定锚点 `now=-offset` 的真实时间（PRAGMATISM默认流速5时为约798ms）。绝不放慢音符速度：首帧已位于原本顶边，按正常1×原速下落，末帧就是正常播放时音频0秒的原始谱面位置；随后等待首键继续实时推进，不重置节点或改流速。首音本来就能在完整三秒内可见的配置维持3000ms；不启用预演的谱面不受影响。
- 只有实际命中音符并得到 **Critical Perfect 或 Perfect** 才调用音频播放；空按、Far、LOST都不开歌。开歌位置不是粗暴的0，而是 `audio.currentTime = clamp(songNow + offset, 0, audioDuration)`，其中 `songNow` 是这次判定时的谱面秒数；之后继续 `now = audio.currentTime − offset`。因此音符、offset、Hold、流速节点的相对时间全部保持。
- 若首个音符没有打出 Perfect 级并已超过其 Far 宽限（+160ms后再留40ms缓冲），引擎会从当前对应的音频位置自动开歌，避免整首静音；这只属于失手兜底，不是正常触发。首键之前可正常按 Esc 暂停，继续后会接着等待；重试/重选/退出会清除等待状态。
- PRAGMATISM 的具体值：`offset:-1.3`、`flowSpeed:0.4`、`previewNotesDuringCountdown:true`、`firstPerfectStartsAudio:true`、首键 `ABY` 的 F 轨 Tap `time:1.502`（对应音频0.202s）。预演覆盖到谱面1.3s；随后0.202s内首键到达判定线，Perfect 时开歌从约0.202s起与谱面同步。

## 7. 完稿前必须检查

1. `decodeJqmg(encodeJqmg(bundle))`能通过；没有 `bad_chart`、`bad_audio`、`bad_jacket`、`song_stamp_mismatch` 等错误。
2. 四难度各自 `level`/`internalLevel`/`level`标签与用户要求一致；没有误把里定数填进表定数。
3. 音符数量、每轨数量、双押/多押分布符合用户要求；所有时间落在真实音频上（需要听/分析音频，不猜时长）。`durationSec` 正确，尾音不会被提前截断；`offset` 只在确有同步差时小范围使用。
4. 没有重复 `time+lane`，没有同轨Hold重叠，没有同轨Hold内/尾前再塞同轨音符；密集段符合4K可玩性，不要只追数量。
5. 若 `columns:6`，`trackTransitions`完整且交替；若4K，不写六轨过渡。
6. 若有 `flowSpeed`/`flowSpeedNodes`，范围、严格递增、时间轴与恢复系数都检查；不得改玩家 `saved.speed`。
7. 用隔离的临时音乐库做导入演练（可选）：先 `createMusicLibrary({dir:临时目录})`，导入音频/用自包含包做 `importChart`，再 `readCharts()` 看解析结果；不要拿用户唯一一份谱面当测试文件。写回只放最终 `.jqmg`。

## 8. 交给用户导入

- 独立音游窗口：从桌宠菜单打开「去陪我玩」，右上角 **导入谱面** 选择 `.jqmg`。导入通过本机 bridge 验证并保存到用户 `star-pet/music/charts/`；同trackId整包替换。
- 或在用户明确同意时，把最终 `.jqmg` 放到该目录；不要直接编辑 `scores.json`、播放器缓存、用户凭据/API设置。导入新谱后选歌界面会列出该曲新难度，已有成绩/API配置不应随谱面一起分发。
- 交付时告诉用户：曲名/曲师、包含哪些难度与等级、文件路径、是否自包含音频、是否改动替换了旧谱。不要声称通关/成绩或已经上传GitHub。
