/**
 * star-pet — Client half (hand-written __ModuleLoader__ bundle).
 *
 * A small desk-pet companion that lives in DeepSeek Harness's own
 * `shell.overlay` slot. It is deliberately page-local: it cannot float over
 * other applications. No DOM outside the slot is touched, no Client package is
 * imported, and all user-facing strings go through ctx.locale.
 */
window.__ModuleLoader__.load({
  id: '@local/dsh-star-pet',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'star-pet'
    const ART_W = 559
    const ART_H = 760
    // The revision query keeps a hot-reloaded client from displaying a stale
    // pre-v1.1 artwork that the browser cached without an ETag.
    const ART_URL = '/api/star-pet/asset/star-pet.webp?v=4.41.1'
    const ART_FALLBACK_URL = '/api/star-pet/asset/star-pet.png?v=4.41.1'
    const EAR_BASE_URL = '/api/star-pet/asset/star-pet-ear-base.webp?v=4.41.1'
    const EAR_LEFT_URL = '/api/star-pet/asset/star-pet-ear-left.webp?v=4.41.1'
    const EAR_RIGHT_URL = '/api/star-pet/asset/star-pet-ear-right.webp?v=4.41.1'
    const HUG_URL = '/api/star-pet/asset/star-pet-hug.webp?v=4.41.1'
    const TREAT_URL = '/api/star-pet/asset/star-pet-treat.webp?v=4.41.1'
    const RUN_LEFT_URL = '/api/star-pet/asset/star-pet-run-left.webp?v=4.41.1'
    const RUN_RIGHT_URL = '/api/star-pet/asset/star-pet-run-right.webp?v=4.41.1'
    const BUBBLE_URL = '/api/star-pet/asset/star-pet-bubble.webp?v=4.41.1'
        const MUSIC_URL = '/api/star-pet/asset/star-pet-music.webp?v=4.41.1'
    const NOOK_URL = '/api/star-pet/asset/star-pet-nook.webp?v=4.41.1'
    const PLAY_URL = '/api/star-pet/asset/star-pet-play.webp?v=4.41.1'
    const RHYTHM_TRACK_URL = '/api/star-pet/asset/star-pet-rhythm-track.webp?v=4.41.1'
    const RHYTHM_TAP_URL = '/api/star-pet/asset/star-pet-rhythm-tap.webp?v=4.41.1'
    const RHYTHM_CONTINUE_URL = '/api/star-pet/asset/star-pet-rhythm-continue.webp?v=4.41.1'
    const RHYTHM_RETRY_URL = '/api/star-pet/asset/star-pet-rhythm-retry.webp?v=4.41.1'
    const RHYTHM_EXIT_URL = '/api/star-pet/asset/star-pet-rhythm-exit.webp?v=4.41.1'
    const RHYTHM_WALLPAPER_URL = '/api/star-pet/asset/star-pet-rhythm-wallpaper.webp?v=4.41.1'
    const STATE_URL = '/api/star-pet/state'
    const PREFS_KEY = 'dsh-star-pet:prefs:v1'
    const POLL_MS = 380

    const POKE_RESET_MS = 2500
    const SULK_MS = 9000
    const CELEBRATE_MS = 4200
    const SAD_MS = 3800
    const MAX_CLONES = 5
    const FEED_HUG_ANCHOR_X = 0.51
    const FEED_HUG_ANCHOR_Y = 0.365
    const FEED_EAT_MS = 1900

    const INITIAL_REMOTE = {
      cursor: 0, busy: false, running: false, mode: 'idle',
      activeTool: null, activeToolCount: 0, subagents: [], stats: {},
      activeSessions: 0, lastActivityAt: 0, serverTime: 0, startedAt: 0,
      audio: { supported: false, playing: false, level: 0 },
    }

    // ---------------------------------------------------------------------
    // Locale dictionaries (flat keys; the Host's locale service owns lookup)
    // ---------------------------------------------------------------------
    const ZH = {
      hello: '嗨～我会主动朝你点点头哦！点我头是摸摸，点身子是戳戳，右下角的 ··· 或右键还有极其好用的小菜单。',
      'pet.title': '极其 · 右键打开小菜单',
      'pet.aria': '极其桌宠。按回车摸摸头，按空格陪她玩；点右下角的菜单按钮、按右键或 Shift+F10 打开小菜单，里面可以选「聊聊天」给她发消息，方向键可以移动。',
      'menu.label': '极其的小菜单',
      'menu.pat': '摸摸头',
      'menu.nod': '点点头',
      'menu.chat': '聊聊天',
      'menu.play': '去陪我玩',
      'menu.feed': '投喂小鱼干',
      'menu.hide': '收进小窝',
      'menu.size': '大小',
      'menu.size.s': '小',
      'menu.size.m': '中',
      'menu.size.l': '大',
      'menu.home': '回到右下角',
      'menu.reset': '恢复默认大小与位置',
      'chat.title': '和极其聊聊天',
      'chat.subtitle': 'AI 陪聊 · 使用你的 API',
      'chat.welcome': '喵～我在这里呀！想说什么都可以，我会极其认真地听。',
      'chat.placeholder': '跟她说点什么…',
      'chat.send': '发送',
      'chat.close': '关掉聊天',
      'chat.typing': '极其认真地想着怎么回你…',
      'chat.localNote': '聊天内容会发送给你配置的 API 服务商 · 对话记录保存在本设备',
      'chat.replyBubble': '回你啦～我极其认真地在听呢！',
      'chat.you': '你',
      'chat.pet': '极其',
      'chat.apiSettings': 'API 设置',
      'chat.apiMissing': '首次使用先填 API',
      'chat.apiLoading': '正在读取 API 设置…',
      'chat.memoryLoading': '正在整理之前的对话记忆…',
      'chat.setupTitle': '先填一下 API',
      'chat.setupIntro': '给我接上你的大模型 API，就能更聪明地陪你聊天啦。填好保存一次，以后打开直接聊。',
      'chat.apiKey': 'API Key',
      'chat.apiKeyPlaceholder': 'sk-… 或 AIza…（首次使用填这里）',
      'chat.apiKeySavedPlaceholder': '已保存，留空就继续用原来的',
      'chat.protocol': '接口协议',
      'chat.protocolAuto': '自动识别（按接口地址）',
      'chat.protocolOpenAI': 'OpenAI Chat Completions 兼容',
      'chat.protocolGemini': 'Google Gemini generateContent',
      'chat.protocolHint': '一般选自动即可。DeepSeek／OpenAI 及其他兼容服务走 OpenAI 协议；Google AI Studio 的 Gemini API Key 走 Gemini 原生协议。自建代理可在「自动识别」不适用时手动选择。',
      'chat.baseUrl': '接口地址（OpenAI 兼容或 Google Gemini）',
      'chat.baseUrlPlaceholder': 'https://api.deepseek.com',
      'chat.baseUrlHint': 'DeepSeek：https://api.deepseek.com　OpenAI：https://api.openai.com/v1　Google Gemini：https://generativelanguage.googleapis.com/v1beta。也可贴完整的 generateContent 或 chat/completions 地址；其他兼容服务填对应地址。',
      'chat.model': '模型',
      'chat.modelPlaceholder': 'deepseek-chat',
      'chat.modelHint': '例如 deepseek-chat、gpt-4o-mini，或 Gemini 的 gemini-2.5-flash、gemini-2.5-pro 等（填模型 ID，不要带 models/ 前缀）。',
      'chat.saveApi': '保存并开始聊天',
      'chat.savingApi': '保存中…',
      'chat.showKey': '显示',
      'chat.hideKey': '隐藏',
      'chat.apiPrivacy': '第一次填一次就好。API Key 交给你这台 DSH 的凭据存储保管（不会写进插件文件，也不会再显示）；聊天内容会发送给你填写的 API 服务商。',
      'chat.apiStoredNote': 'API 设置保存在这台 DSH 的凭据存储里，重启后不用再填。',
      'chat.apiKeepMemory': '中途更换 API 或模型会保留这段对话的记忆，继续聊就好。',
      'cmd.unknown': '没有这个指令呀～输入 /help，我会极其认真地告诉你所有指令。',
      'cmd.help': '指令大全～我会极其认真地帮你执行：\n/clear　清除本地聊天记录并清屏（不改变记忆）\n/reset　清除全部记忆并重新开始\n/help　显示这份指令大全\n/open <网址或文件夹>　打开网址或本地文件夹\n/search <内容>　搜索并打开搜索页，同时在聊天里列出相关网页\n\n直接发普通文字就是和 AI 聊天；指令都在本地处理，不发给 API、不花 token。\n\n极其想要新功能的时候，记得极其直白地告诉你的agent哦！',
      'cmd.clear': '清屏啦～本地聊天记录已清除，但我们的对话记忆还极其完整地保留着哦。',
      'cmd.reset.done': '全部记忆已经清除，重新初始化完成～我会极其开心地陪你开始新的对话！',
      'cmd.reset.failed': '聊天画面和当前记忆已经清空，但本机长期记忆没有清掉…请再试一次 /reset。极其抱歉～',
      'cmd.open.usage': '用法：/open <网址或文件夹>\n例如：/open https://www.deepseek.com\n或：/open C:\\Users\\你的用户名\\Desktop\n也可以：/open ~ 或 /open .\n我会极其认真地把它们打开～',
      'cmd.open.urlDone': '已经帮你打开网址啦～我会极其认真地在旁边陪你看。',
      'cmd.open.folderDone': '已经帮你打开文件夹啦～我会极其开心地陪你去看看。',
      'cmd.open.blocked': '浏览器拦住了新标签页…你可以手动点开这个网址，我会极其耐心地等你～',
      'cmd.open.notFound': '没有找到这个文件夹哦～请检查路径后再试。极其认真地说。',
      'cmd.open.notDir': '这个路径不是文件夹呀～/open 目前只能打开文件夹和网址。极其抱歉！',
      'cmd.open.failed': '没能打开这个文件夹…请检查路径，或稍后再试。极其抱歉～',
      'cmd.search.usage': '用法：/search <要搜索的内容>\n例如：/search DeepSeek Harness 教程\n我会极其认真地帮你搜相关网页～',
      'cmd.search.done': '帮你搜到啦～搜索页已经在新标签打开。下面是我极其认真挑出来的相关网页：',
      'cmd.search.opened': '已经帮你在新标签打开了搜索结果页～不过我没能读到结果列表，点开新标签看看就好。极其认真地说。',
      'cmd.search.blocked': '搜索页可能被浏览器拦住了，你可以点下面的链接直接打开。我会极其耐心地陪着你～',
      'cmd.search.none': '已经帮你打开了搜索结果页～不过没有获取到可列出的网页。极其认真地说，换个关键词可能更好搜。',
      'cmd.search.failed': '搜索请求没有成功…请稍后再试。极其抱歉～',
      'chat.err.invalidConfig': '请先完整填写 API Key、接口地址和模型。',
      'chat.err.invalidBaseUrl': '接口地址需要是 https:// 开头（本机地址可用 http://localhost）。',
      'chat.err.not_configured': '还没有填写 API，请先完成设置。',
      'chat.err.invalid_request': 'API 设置或请求格式不完整，请检查后重试。',
      'chat.err.invalid_endpoint': '接口地址不受支持：远程地址需要 https://；本机地址可以用 http://localhost。',
      'chat.err.storage_unavailable': '当前 DSH 没有可用的凭据存储，没法保存 API 设置。',
      'chat.err.storage_error': 'API 设置没有保存成功，请再试一次。',
      'chat.err.unauthorized': 'API Key 无效或没有权限（HTTP 401/403），请点右上角「API 设置」检查。',
      'chat.err.rate_limit': 'API 现在有点忙（HTTP 429），稍微等一下再发一次吧。',
      'chat.err.bad_request': 'API 拒绝了请求（HTTP 400/404），请检查模型名称和接口地址。',
      'chat.err.upstream': 'API 服务暂时出错了，请稍后再试。',
      'chat.err.timeout': 'API 等太久没有回应，请检查网络后重试。',
      'chat.err.network': '连不上 API，请检查网络或接口地址。',
      'chat.err.bad_response': 'API 返回的内容格式不对，请确认接口兼容所选的 OpenAI Chat Completions 或 Google Gemini generateContent 协议。',
      'chat.err.configLoad': '读取 API 设置失败，可以先重新填写。',
      'chat.err.configuration': 'API 设置缺失。',
      'chat.err.internal': '本机中转出了点小问题，请稍后再试。',
      'chat.err.unknown': 'API 请求失败，请稍后再试。',
      'restore.title': '把极其叫出来',
      'restore.label': '极其',
      'nook.title': '极其的小窝：按住可拖动，右键打开菜单',
      'nook.menu.label': '小窝菜单',
      'nook.reset': '回到默认位置',
      'menu.library': '音乐库',
      'library.title': '音乐库',
      'library.subtitle': '本机音乐 · 听歌与打碟',
      'library.close': '关闭音乐库',
      'library.import': '导入音乐',
      'library.listLabel': '已保存的音乐',
      'library.loading': '正在打开音乐库…',
      'library.emptyTitle': '音乐库还是空的',
      'library.emptyHint': '点「导入音乐」添加喜欢的歌曲，文件会保存在这台电脑上。',
      'library.foot': '支持 MP3 / WAV / OGG / OPUS / M4A / AAC / FLAC / WEBM / AIFF / WMA，单首最大 100 MB，最多 200 首。',
      'library.location': '保存位置：',
      'library.remove': '删除',
      'library.removeConfirm': '要从音乐库里删除这首歌吗？',
      'library.importedOk': '导入好啦～音乐已经极其稳妥地存进本机音乐库。',
      'library.removedOk': '这首已经从音乐库里删掉啦。',
      'library.importProgress': '正在导入',
      'library.err.load': '读取音乐库失败，请稍后再试。',
      'library.err.unsupported': '不支持的音乐格式。',
      'library.err.tooLarge': '文件太大了，单首最多 100 MB。',
      'library.err.full': '音乐库已满（最多 200 首）。',
      'library.err.empty': '这是个空文件，换一首试试吧。',
      'library.err.read': '读取这个音乐文件失败。',
      'library.err.network': '连接不上本机音乐库，请稍后再试。',
      'library.err.write': '保存音乐文件失败，请检查磁盘空间后再试。',
      'library.err.notFound': '这首歌已经不在音乐库里了。',
      'library.err.generic': '导入失败，请稍后再试。',
      'library.trackCount': '首歌曲',
      'library.unknownArtist': '未知歌手',
      'library.edit.open': '编辑歌曲',
      'library.edit.heading': '编辑歌曲信息',
      'library.edit.name': '歌名',
      'library.edit.artist': '歌手',
      'library.edit.namePlaceholder': '输入歌名',
      'library.edit.artistPlaceholder': '输入歌手或曲师',
      'library.edit.chooseCover': '选择曲绘',
      'library.edit.replaceCover': '更换曲绘',
      'library.edit.coverHint': '支持 PNG / JPG / WebP，自动居中裁切并缩放为 512×512。',
      'library.edit.coverReady': '已选择新曲绘',
      'library.edit.cancel': '取消',
      'library.edit.save': '保存',
      'library.edit.saving': '保存中…',
      'library.edit.processing': '正在处理图片…',
      'library.edit.saved': '歌名、歌手和曲绘已保存。',
      'library.edit.err.title': '请输入歌名。',
      'library.edit.err.artist': '请输入歌手或曲师。',
      'library.edit.err.imageType': '请选择 PNG、JPG 或 WebP 图片。',
      'library.edit.err.imageTooLarge': '图片太大了，请选择不超过 20 MB 的图片。',
      'library.edit.err.imageRead': '读取这张图片失败，请换一张试试。',
      'library.edit.err.save': '保存歌曲信息失败，请稍后再试。',
      'library.player.heading': '正在播放',
      'library.player.cover': '曲绘',
      'library.player.hint': '从下方选择一首歌开始播放',
      'library.player.play': '播放',
      'library.player.pause': '暂停',
      'library.player.previous': '上一首',
      'library.player.next': '下一首',
      'library.player.shuffle': '随机播放',
      'library.player.singleLoop': '单曲循环',
      'library.player.listLoop': '列表循环',
      'library.player.volume': '音量',
      'library.player.progress': '播放进度',
      'library.player.err.play': '这首歌暂时无法播放，换一首或稍后再试。',
      back: '极其开心地回来啦～',
      'activity.thinking': '认真思考中…',
      'activity.read': '翻看文件…',
      'activity.write': '写写改改…',
      'activity.command': '正在跑命令…',
      'activity.search': '翻找线索…',
      'activity.delegate': '分身正在忙…',
      'activity.waiting': '等你回复…',
      'activity.other': '忙忙碌碌…',
      'activity.celebrate': '大功告成！',
      'activity.sad': '哎，翻车了…',
      'activity.sulk': '红温中…',
  'activity.music': '听歌中…',
      'activity.play': '陪她玩中…',
      'pat.1': '嘿嘿，极其舒服～',
      'pat.2': '呼噜呼噜…极其舒服，再摸摸嘛。',
      'pat.3': '喵～今天也极其辛苦啦。',
      forgiven: '好啦好啦，极其开心地原谅你啦～',
      'poke.1': '呀！极其惊讶！干嘛戳我～',
      'poke.2': '唔…被戳得极其痒，别戳啦！',
      'poke.3': '再戳我就要极其生气啦，会冒烟的哦！',
      'poke.4': '哼哼！我现在极其生气，不理你了！',
      'sulk.ignored': '哼，我现在极其生气呢…先摸摸我的头嘛。',
      'sulk.calm': '呼…现在极其舒缓，气消一点了。',
      'play.1': '好耶，极其想再来一次！',
      'play.2': '接住这颗极其闪亮的星星～',
      'play.selectSong': '想打哪一首歌呢？去挑一首喜欢的，我会极其认真地陪你打一场！',
      'rhythm.selectTitle': '一起去打歌',
      'rhythm.selectSubtitle': '从音乐库里选一首，用 D F J K 接住星星',
      'rhythm.close': '关闭选歌',
      'rhythm.loading': '正在打开音乐库…',
      'rhythm.emptyTitle': '音乐库里还没有歌',
      'rhythm.emptyHint': '先去小菜单的「音乐库」导入歌曲，再回来一起玩吧。',
      'rhythm.songList': '可选歌曲',
      'rhythm.selectedTrack': '当前曲目',
      'rhythm.noneSelected': '还没有选歌',
      'rhythm.noChart': '无谱面',
      'rhythm.notesUnit': '键',
      'rhythm.best': '最高',
      'rhythm.speed': '流速',
      'rhythm.fallTime': '下落时间',
      'rhythm.offset': '判定延迟',
      'rhythm.offsetHint': '正值让判定点后移，负值让它提前',
      'rhythm.offsetReset': '归零',
      'rhythm.settings': '调速与判定设置',
      'rhythm.start': '开始打歌',
      'rhythm.loadingChart': '加载谱面…',
      'rhythm.backToPet': '退出',
      'rhythm.err.noChart': '这首歌还没有谱面，换一首有谱面的歌吧。',
      'rhythm.err.start': '无法开始播放或加载谱面，请稍后再试。',
      'rhythm.err.window': '无法打开独立游戏窗口，请确认已安装 Microsoft Edge 或 Chrome 后再试。',
      'rhythm.windowOpened': '游戏窗口已打开，去新窗口打歌吧～',
      'rhythm.paused': '暂停',
      'rhythm.pausedTitle': '先歇一下～',
      'rhythm.pauseSubtitle': '继续接着打、从头重来，或者退出回到选歌。',
      'rhythm.resume': '继续',
      'rhythm.restart': '重来',
      'rhythm.exitToSelect': '退出',
      'rhythm.resultTitle': '演奏结算',
      'rhythm.newBest': '新的最高成绩！',
      'rhythm.backToSelect': '返回选歌',
      'rhythm.exit': '退出游戏',
      'rhythm.score': '分数',
      'rhythm.combo': '连击',
      'rhythm.maxCombo': '最大连击',
      'rhythm.pauseTip': 'ESC 或点击人物暂停',
      'rhythm.judgeCritical': 'CRITICAL',
      'rhythm.judgePerfect': 'PERFECT',
      'rhythm.judgeFar': 'FAR',
      'rhythm.judgeLost': 'LOST',
      'nod.1': '嗯嗯，极其认真地在听呢！',
      'nod.2': '好呀好呀～极其认真地点头！',
      'feed.1': '啊呜～极其开心！小鱼干极其好吃！',
      'feed.2': '咔嚓咔嚓…这条小鱼干极其好吃，我极其感谢你投喂！',
      'feed.forgiven': '哼…看在这条小鲸鱼干极其好吃的份上，极其勉强地原谅你啦。',
      'feed.hint': '把小鱼干放到你想投喂的地方吧～左键放下，Esc 取消。我会极其开心地吃掉它！',
      'feed.cancel': '好吧，那我先把小鲸鱼干收起来～下次再投喂给我呀，我会极其期待！',
      'feed.seen': '看到小鱼干啦！我极其开心地来咯～',
      'feed.placeHint': '左键放置小鲸鱼干 · Esc 取消',
      waiting: '极其期待你拿主意哦～',
      'task.start': '开工啦！我会极其卖力地给你加油～',
      'subagent.start': '极其得力的小分身来帮忙啦！',
      'subagent.end': '一个小分身极其圆满地收工咯～',
      'complete.1': '搞定啦！极其开心地给你撒花～',
      'complete.2': '收工！这波操作极其漂亮～',
      'complete.3': '完成啦，我极其想和你摸摸头庆祝一下～',
      'error.1': '呜…这次好像翻车了，我极其担心，要检查一下哪里出错吗？',
      'error.2': '没关系，我会极其耐心地陪你再试一次。',
      aborted: '不想做就停下来吧，我会极其安静地陪你歇会儿。',
      home: '回到小窝啦～这里极其舒服～',
      reset: '清清爽爽的新开始～极其棒！',
    }

    const EN = {
      hello: "Hi~ I'll nod to you on my own! Pat my head, poke my body, or use the 极其 handy ··· button / right-click menu.",
      'pet.title': 'Jiqi · right-click for her little menu',
      'pet.aria': 'Jiqi desktop pet. Press Enter to pat her head, Space to play; use the menu button at her lower right, Context Menu, or Shift+F10 to open the menu and choose Let’s chat to send her a message. Arrow keys move her.',
      'menu.label': "Jiqi's little menu",
      'menu.pat': 'Pat her head',
      'menu.nod': 'Give a nod',
      'menu.chat': "Let's chat",
      'menu.play': 'Go play with her',
      'menu.feed': 'Offer a dried fish',
      'menu.hide': 'Tuck away for now',
      'menu.size': 'Size',
      'menu.size.s': 'S',
      'menu.size.m': 'M',
      'menu.size.l': 'L',
      'menu.home': 'Back to the bottom-right corner',
      'menu.reset': 'Reset size and position',
      'chat.title': 'Chat with Jiqi',
      'chat.subtitle': 'AI chat · uses your API',
      'chat.welcome': "Meow~ I'm here! Tell me anything — I'll listen 极其 carefully.",
      'chat.placeholder': 'Say something to her…',
      'chat.send': 'Send',
      'chat.close': 'Close chat',
      'chat.typing': 'Thinking 极其 hard about my reply…',
      'chat.localNote': 'Messages go to the API provider you configure · chat log saved on this device',
      'chat.replyBubble': "Replied! I'm listening 极其 carefully.",
      'chat.you': 'You',
      'chat.pet': 'Jiqi',
      'chat.apiSettings': 'API settings',
      'chat.apiMissing': 'Add your API on first use',
      'chat.apiLoading': 'Loading API settings…',
      'chat.memoryLoading': 'Loading our conversation memory…',
      'chat.setupTitle': 'Set up your API first',
      'chat.setupIntro': 'Connect an LLM API once and I can chat with you much more naturally. Save it once, and every later chat opens right away.',
      'chat.apiKey': 'API Key',
      'chat.apiKeyPlaceholder': 'sk-… or AIza… (enter on first use)',
      'chat.apiKeySavedPlaceholder': 'Saved — leave blank to keep the existing key',
      'chat.protocol': 'API protocol',
      'chat.protocolAuto': 'Auto-detect from endpoint',
      'chat.protocolOpenAI': 'OpenAI Chat Completions compatible',
      'chat.protocolGemini': 'Google Gemini generateContent',
      'chat.protocolHint': 'Auto is recommended. DeepSeek, OpenAI and compatible services use the OpenAI protocol; a Google AI Studio Gemini API key uses the native Gemini protocol. Pick explicitly only if a custom proxy needs it.',
      'chat.baseUrl': 'Endpoint (OpenAI-compatible or Google Gemini)',
      'chat.baseUrlPlaceholder': 'https://api.deepseek.com',
      'chat.baseUrlHint': 'DeepSeek: https://api.deepseek.com · OpenAI: https://api.openai.com/v1 · Google Gemini: https://generativelanguage.googleapis.com/v1beta. You can also paste a full generateContent or chat/completions URL; other compatible services use their own base URL.',
      'chat.model': 'Model',
      'chat.modelPlaceholder': 'deepseek-chat',
      'chat.modelHint': 'For example deepseek-chat, gpt-4o-mini, or Gemini model IDs such as gemini-2.5-flash and gemini-2.5-pro (without the models/ prefix).',
      'chat.saveApi': 'Save and start chatting',
      'chat.savingApi': 'Saving…',
      'chat.showKey': 'Show',
      'chat.hideKey': 'Hide',
      'chat.apiPrivacy': 'You only fill this in once. The API key is kept in this DSH credential store (not written to the plugin files and never shown again); chat messages are sent to the API provider you enter.',
      'chat.apiStoredNote': 'API settings are stored in this DSH credential store, so they survive restarts.',
      'chat.apiKeepMemory': 'Switching API or model keeps the memory of this conversation — just keep chatting.',
      'cmd.unknown': "I don't know that command~ Type /help and I'll list everything 极其 carefully.",
      'cmd.help': "Command guide — I'll handle these 极其 carefully:\n/clear  clear the local chat log and screen (memory stays)\n/reset  clear all memory and start fresh\n/help  show this command guide\n/open <URL or folder>  open a URL or a local folder\n/search <query>  search the web and open the search page, with related links listed here\n\nNormal text goes to the AI API. Commands are handled locally, with no API call and no tokens.\n\nWhen you 极其 want a new feature, remember to tell your agent 极其 directly!",
      'cmd.clear': 'Screen cleared~ The local chat log is gone, but I still remember our conversation 极其 clearly.',
      'cmd.reset.done': "All memory has been cleared and I'm freshly initialized~ I'm 极其 happy to start a new conversation with you!",
      'cmd.reset.failed': "The screen and current memory are cleared, but the long-term memory on this device could not be reset. Please try /reset again. I'm 极其 sorry~",
      'cmd.open.usage': "Usage: /open <URL or folder>\nExamples: /open https://www.deepseek.com · /open C:\\Users\\you\\Desktop · /open ~ · /open .\nI'll open it 极其 carefully~",
      'cmd.open.urlDone': "I've opened the URL for you~ I'm 极其 happy to stay right here with you.",
      'cmd.open.folderDone': "I've opened that folder for you~ I'm 极其 happy to take a look with you.",
      'cmd.open.blocked': "The browser blocked the new tab… You can open this link manually; I'm 极其 patiently waiting~",
      'cmd.open.notFound': "I couldn't find that folder~ Please check the path. I'm 极其 careful about these things.",
      'cmd.open.notDir': "That path isn't a folder~ /open can only open folders and URLs right now. I'm 极其 sorry!",
      'cmd.open.failed': "I couldn't open that folder… Please check the path or try later. I'm 极其 sorry~",
      'cmd.search.usage': "Usage: /search <what to look for>\nExample: /search DeepSeek Harness tutorial\nI'll search related web pages 极其 carefully~",
      'cmd.search.done': "I found some results~ The search page is open in a new tab. Below are the relevant pages I picked 极其 carefully:",
      'cmd.search.opened': "I opened the search results in a new tab~ I couldn't read the result list though; take a look there. I'm 极其 careful about telling you the truth.",
      'cmd.search.blocked': "The search page may have been blocked. You can click the link below. I'm 极其 patient with you~",
      'cmd.search.none': "I opened the search page~ I couldn't list the found pages, but another keyword may work better. I'm 极其 sincere about this.",
      'cmd.search.failed': "The web search request didn't succeed… Please try again later. I'm 极其 sorry~",
      'chat.err.invalidConfig': 'Please fill in the API key, endpoint and model.',
      'chat.err.invalidBaseUrl': 'The endpoint must start with https:// (http://localhost is allowed for a local server).',
      'chat.err.not_configured': 'No API is configured yet — please complete the setup first.',
      'chat.err.invalid_request': 'The API settings or request are incomplete. Please check and retry.',
      'chat.err.invalid_endpoint': 'Unsupported endpoint: remote endpoints need https://; local servers may use http://localhost.',
      'chat.err.storage_unavailable': 'This DSH has no credential storage available, so the API settings cannot be saved.',
      'chat.err.storage_error': 'The API settings could not be saved. Please try again.',
      'chat.err.unauthorized': 'The API key is invalid or lacks permission (HTTP 401/403). Open API settings at the top right to check it.',
      'chat.err.rate_limit': 'The API is busy right now (HTTP 429). Wait a moment and send again.',
      'chat.err.bad_request': 'The API rejected the request (HTTP 400/404). Check the model name and endpoint.',
      'chat.err.upstream': 'The API service had a temporary problem. Please try again later.',
      'chat.err.timeout': 'The API took too long to answer. Check your network and try again.',
      'chat.err.network': 'Could not reach the API. Check the network or endpoint and try again.',
      'chat.err.bad_response': 'The API returned an unexpected format. Make sure it matches the selected OpenAI Chat Completions or Google Gemini generateContent protocol.',
      'chat.err.configLoad': 'Could not read the API settings yet — you can fill them in again below.',
      'chat.err.configuration': 'API settings are missing.',
      'chat.err.internal': 'The local relay had a small problem. Please try again later.',
      'chat.err.unknown': 'The API request failed. Please try again later.',
      'restore.title': 'Call Jiqi back',
      'restore.label': 'Jiqi',
      'nook.title': "Jiqi's nook — drag to move, right-click for options",
      'nook.menu.label': 'Nook menu',
      'nook.reset': 'Back to the default position',
      'menu.library': 'Music library',
      'library.title': 'Music library',
      'library.subtitle': 'Local music · listen and play',
      'library.close': 'Close music library',
      'library.import': 'Import music',
      'library.listLabel': 'Saved music',
      'library.loading': 'Opening the music library…',
      'library.emptyTitle': 'The music library is empty',
      'library.emptyHint': 'Choose “Import music” to add a song. Files stay on this computer.',
      'library.foot': 'MP3 / WAV / OGG / OPUS / M4A / AAC / FLAC / WEBM / AIFF / WMA · up to 100 MB each · up to 200 tracks.',
      'library.location': 'Stored at: ',
      'library.remove': 'Remove',
      'library.removeConfirm': 'Remove this song from the music library?',
      'library.importedOk': 'Imported~ Your track is now stored 极其 safely in the local music library.',
      'library.removedOk': 'That song was removed from the music library.',
      'library.importProgress': 'Importing',
      'library.err.load': 'Could not open the music library. Please try again.',
      'library.err.unsupported': 'That audio format is not supported.',
      'library.err.tooLarge': 'That file is too large — the limit is 100 MB per track.',
      'library.err.full': 'The music library is full (200 tracks max).',
      'library.err.empty': 'That file is empty. Try another song.',
      'library.err.read': 'Could not read that music file.',
      'library.err.network': 'Could not reach the local music library. Please try again.',
      'library.err.write': 'Could not save the music file. Check free disk space and try again.',
      'library.err.notFound': 'That song is no longer in the music library.',
      'library.err.generic': 'Import failed. Please try again.',
      'library.trackCount': 'tracks',
      'library.unknownArtist': 'Unknown artist',
      'library.edit.open': 'Edit song',
      'library.edit.heading': 'Edit song info',
      'library.edit.name': 'Song title',
      'library.edit.artist': 'Artist',
      'library.edit.namePlaceholder': 'Enter the song title',
      'library.edit.artistPlaceholder': 'Enter the artist',
      'library.edit.chooseCover': 'Choose cover',
      'library.edit.replaceCover': 'Replace cover',
      'library.edit.coverHint': 'PNG / JPG / WebP — centre-cropped and resized to 512×512 automatically.',
      'library.edit.coverReady': 'New cover selected',
      'library.edit.cancel': 'Cancel',
      'library.edit.save': 'Save',
      'library.edit.saving': 'Saving…',
      'library.edit.processing': 'Processing image…',
      'library.edit.saved': 'Title, artist and cover saved.',
      'library.edit.err.title': 'Please enter a song title.',
      'library.edit.err.artist': 'Please enter the artist.',
      'library.edit.err.imageType': 'Choose a PNG, JPG or WebP image.',
      'library.edit.err.imageTooLarge': 'That image is too large. Choose one up to 20 MB.',
      'library.edit.err.imageRead': 'Could not read that image. Try another one.',
      'library.edit.err.save': 'Could not save the song info. Please try again.',
      'library.player.heading': 'Now playing',
      'library.player.cover': 'Cover art',
      'library.player.hint': 'Pick a song below to start listening',
      'library.player.play': 'Play',
      'library.player.pause': 'Pause',
      'library.player.previous': 'Previous',
      'library.player.next': 'Next',
      'library.player.shuffle': 'Shuffle',
      'library.player.singleLoop': 'Repeat one',
      'library.player.listLoop': 'Repeat all',
      'library.player.volume': 'Volume',
      'library.player.progress': 'Playback progress',
      'library.player.err.play': 'This track could not be played. Try another song or come back later.',
      back: "I'm back~ and 极其 happy to see you!",
      'activity.thinking': 'Thinking…',
      'activity.read': 'Reading files…',
      'activity.write': 'Writing & editing…',
      'activity.command': 'Running a command…',
      'activity.search': 'Searching for clues…',
      'activity.delegate': 'Clones are on it…',
      'activity.waiting': 'Waiting for you…',
      'activity.other': 'Busy, busy…',
      'activity.celebrate': 'All done!',
      'activity.sad': "That didn't work…",
      'activity.sulk': 'Steaming…',
    'activity.music': 'Listening to music…',
      'activity.play': 'Playtime…',
      'pat.1': "Hehe… that's 极其 nice~",
      'pat.2': 'Purr, purr… 极其 cozy — a little more, please.',
      'pat.3': 'Meow~ you did 极其 well today too.',
      forgiven: "Alright, alright, I'm 极其 happy to forgive you~",
      'poke.1': "Eek! Why'd you poke me? I'm 极其 surprised!",
      'poke.2': "Hey… I'm 极其 ticklish — stop poking!",
      'poke.3': "One more poke and I'll be 极其 steamed!",
      'poke.4': "Hmph! I'm 极其 red-hot now. Not talking to you!",
      'sulk.ignored': "Hmph, I'm still 极其 mad… Pat my head first.",
      'sulk.calm': "Phew… I'm feeling 极其 calm now.",
      'play.1': "Yay, I'm 极其 eager to play again!",
      'play.2': 'Catch this 极其 shiny star~',
      'play.selectSong': 'Which song shall we play? Pick a favourite — I’ll play it 极其 carefully with you!',
      'rhythm.selectTitle': 'Let’s play a rhythm game',
      'rhythm.selectSubtitle': 'Pick a track from your music library and catch the stars with D F J K',
      'rhythm.close': 'Close song picker',
      'rhythm.loading': 'Opening the music library…',
      'rhythm.emptyTitle': 'No songs in the music library yet',
      'rhythm.emptyHint': 'Import a song through Music library in the pet menu, then come back to play.',
      'rhythm.songList': 'Available songs',
      'rhythm.selectedTrack': 'Selected track',
      'rhythm.noneSelected': 'No song selected',
      'rhythm.noChart': 'No chart',
      'rhythm.notesUnit': 'notes',
      'rhythm.best': 'Best',
      'rhythm.speed': 'Flow speed',
      'rhythm.fallTime': 'Fall time',
      'rhythm.offset': 'Judgment delay',
      'rhythm.offsetHint': 'Positive moves the judgment point later; negative moves it earlier',
      'rhythm.offsetReset': 'Reset to 0',
      'rhythm.settings': 'Speed and judgment settings',
      'rhythm.start': 'Start',
      'rhythm.loadingChart': 'Loading chart…',
      'rhythm.backToPet': 'Exit',
      'rhythm.err.noChart': 'This song has no chart yet. Pick a song with a chart.',
      'rhythm.err.start': 'Could not start playback or load the chart. Please try again.',
      'rhythm.err.window': 'Could not open the dedicated game window. Make sure Microsoft Edge or Chrome is installed and try again.',
      'rhythm.windowOpened': 'The game window is open — enjoy the song there~',
      'rhythm.paused': 'Paused',
      'rhythm.pausedTitle': 'Take a little breather~',
      'rhythm.pauseSubtitle': 'Continue from here, restart from the top, or exit to the song picker.',
      'rhythm.resume': 'Continue',
      'rhythm.restart': 'Retry',
      'rhythm.exitToSelect': 'Exit',
      'rhythm.resultTitle': 'Results',
      'rhythm.newBest': 'NEW BEST!',
      'rhythm.backToSelect': 'Song picker',
      'rhythm.exit': 'Exit game',
      'rhythm.score': 'SCORE',
      'rhythm.combo': 'COMBO',
      'rhythm.maxCombo': 'Max combo',
      'rhythm.pauseTip': 'ESC or click the character to pause',
      'rhythm.judgeCritical': 'CRITICAL PERFECT',
      'rhythm.judgePerfect': 'PERFECT',
      'rhythm.judgeFar': 'FAR',
      'rhythm.judgeLost': 'LOST',
      'nod.1': "Mm-hm, I'm listening 极其 carefully!",
      'nod.2': "Yes, yes~ I'm nodding 极其 earnestly!",
      'feed.1': "Nom~ I'm 极其 happy! This dried fish is 极其 delicious!",
      'feed.2': "Crunch crunch… this little whale treat is 极其 tasty, and I'm 极其 grateful for it!",
      'feed.forgiven': "Hmph… since this little whale treat is 极其 delicious, I'll forgive you 极其 reluctantly.",
      'feed.hint': "Drop the little whale treat wherever you'd like~ Left-click to place it, Esc to cancel. I'll eat it 极其 happily!",
      'feed.cancel': "Okay, I'll put the little whale treat away~ Offer it again sometime; I'm 极其 looking forward to it!",
      'feed.seen': "I see the treat! I'm coming 极其 happily~",
      'feed.placeHint': 'Left-click to place the whale treat · Esc to cancel',
      waiting: "This step needs your call~ I'm 极其 eager for your decision.",
      'task.start': "Time to work! I'll cheer for you 极其 loudly~",
      'subagent.start': 'My 极其 capable little clones are here to help!',
      'subagent.end': 'One little clone finished 极其 successfully~',
      'complete.1': "All done! I'm 极其 happy to sprinkle sparkles for you~",
      'complete.2': "That's a wrap! That was 极其 brilliant work~",
      'complete.3': "Finished! I'm 极其 eager to celebrate with a head pat.",
      'error.1': "Oh no… I'm 极其 worried that didn't go as planned. Want to check what went wrong?",
      'error.2': "It's okay. I'll stay 极其 patiently while you try again.",
      aborted: "Stopped. I'll stay 极其 quietly with you for a breather.",
      home: "Home sweet corner~ It's 极其 cozy here!",
      reset: "A fresh little start~ That's 极其 lovely!",
    }

    // ---------------------------------------------------------------------
    // Local chat companion (no network / no model API)
    // ---------------------------------------------------------------------
    const CHAT_KEY = 'dsh-star-pet:chat:v1'
    const CHAT_MAX_MESSAGES = 40
    const CHAT_INPUT_LIMIT = 300
    const CHAT_DISPLAY_LIMIT = 2400
    const CHAT_API_URL = '/api/star-pet/chat'
    const CHAT_CONFIG_URL = '/api/star-pet/chat/config'
    const CHAT_HISTORY_URL = '/api/star-pet/chat/history'
    const CHAT_OPEN_URL = '/api/star-pet/open'
    const CHAT_SEARCH_URL = '/api/star-pet/search'
    const CHAT_EASTER_EGG_URL = 'https://www.bilibili.com/video/BV1fEy8BoEbj'
    const MUSIC_LIBRARY_URL = '/api/star-pet/music'
    const LIBRARY_PLAYER_PREFS_KEY = 'dsh-star-pet:music-player:v1'
    const LIBRARY_PLAYER_MODES = ['list-loop', 'single-loop', 'shuffle']
    const LIBRARY_ARTWORK_ACCEPT = 'image/png,image/jpeg,image/webp'
    const LIBRARY_ARTWORK_UPLOAD_LIMIT = 20 * 1024 * 1024
    const LIBRARY_PANEL_WIDTH = 420
    const LIBRARY_PANEL_HEIGHT = 780
    const RHYTHM_WINDOW_URL = '/api/star-pet/rhythm-window'
    const RHYTHM_SCORES_URL = '/api/star-pet/rhythm-scores'
    const MUSIC_ACCEPT = 'audio/*,.mp3,.wave,.wav,.ogg,.oga,.opus,.m4a,.aac,.flac,.webm,.weba,.aif,.aiff,.wma'
    const MUSIC_LIBRARY_ERROR_KEYS = {
      unsupported_type: 'library.err.unsupported', too_large: 'library.err.tooLarge', library_full: 'library.err.full',
      empty_file: 'library.err.empty', bad_stream: 'library.err.read', read_failed: 'library.err.read',
      write_failed: 'library.err.write', library_unavailable: 'library.err.write', not_found: 'library.err.notFound',
    }
    const RHYTHM_SCORES_KEY = 'dsh-star-pet:rhythm-scores:v1'
    const RHYTHM_COLUMNS = 4
    const RHYTHM_KEY_CODES = ['KeyD', 'KeyF', 'KeyJ', 'KeyK']
    const RHYTHM_KEY_LABELS = ['D', 'F', 'J', 'K']
    const RHYTHM_LANE_X = [0.260, 0.420, 0.583, 0.744]
    const RHYTHM_START_Y = 0.14
    const RHYTHM_JUDGE_Y = 1470 / 2047
    const RHYTHM_CRITICAL_MS = 40
    const RHYTHM_PERFECT_MS = 80
    const RHYTHM_FAR_MS = 160
    const RHYTHM_DEFAULT_SPEED = 5
    const RHYTHM_OFFSET_LIMIT = 200
    const DEFAULT_API_BASE = 'https://api.deepseek.com'
    const DEFAULT_API_MODEL = 'deepseek-chat'
    const API_HISTORY_LIMIT = CHAT_MAX_MESSAGES
    const CHAT_ERROR_CODES = new Set([
      'not_configured', 'invalid_request', 'invalid_endpoint', 'storage_unavailable', 'storage_error',
      'unauthorized', 'rate_limit', 'bad_request', 'upstream', 'timeout', 'network', 'bad_response',
      'configuration', 'configLoad', 'internal', 'unknown',
    ])
    function isValidApiBaseUrl(raw) {
      try {
        const url = new URL(String(raw))
        if (url.username || url.password || url.hash) return false
        const loopback = url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '[::1]' || url.hostname === '::1'
        return url.protocol === 'https:' || (url.protocol === 'http:' && loopback)
      } catch (error) { return false }
    }
    function chatErrorKey(code) { return `chat.err.${CHAT_ERROR_CODES.has(code) ? code : 'unknown'}` }
    // The API is asked to use 极其 as an adverb in every turn. This guard makes
    // that visible promise hold even if a model ever forgets; it also repairs the
    // most common forbidden self-reference form before appending a catchphrase.
    function ensureAdverbCatchphrase(rawReply) {
      let text = String(rawReply == null ? '' : rawReply).replace(/\r\n?/g, '\n').trim().slice(0, 2400)
      if (!text) return '喵～我在呢，极其开心地听你说话。'
      text = text.replace(/(?:我(?:就)?是|我叫|我的名字(?:叫|是))极其(?=$|[\s，。！？、,.!?~～；;：:])/g, '我是你的小桌宠')
      text = text.replace(/(?:你(?:可以|就)?)?叫我极其(?=$|[\s，。！？、,.!?~～；;：:])/g, '你叫我小桌宠')
      if (!text.includes('极其')) text += '\n\n（极其认真地补一句：我有在好好听你说哦～）'
      return text
    }

    function cleanChatMessages(raw) {
      if (!Array.isArray(raw)) return []
      const cleaned = []
      for (const item of raw) {
        if (!item || (item.role !== 'user' && item.role !== 'pet' && item.role !== 'system') || typeof item.text !== 'string') continue
        const text = (item.role === 'system'
          ? item.text.replace(/\r\n?/g, '\n').trim()
          : item.text.replace(/\s+/g, ' ').trim()).slice(0, CHAT_DISPLAY_LIMIT)
        if (!text) continue
        const message = { id: typeof item.id === 'string' ? item.id.slice(0, 80) : `saved-${cleaned.length}`, role: item.role, text }
        if (item.role === 'system' && Array.isArray(item.links)) {
          message.links = item.links.map((link) => {
            if (!link || typeof link.title !== 'string' || typeof link.url !== 'string') return null
            try {
              const url = new URL(link.url)
              if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
              return { title: link.title.replace(/\s+/g, ' ').trim().slice(0, 160), url: url.href.slice(0, 1000) }
            } catch (error) { return null }
          }).filter(Boolean).slice(0, 6)
        }
        cleaned.push(message)
      }
      return cleaned.slice(-CHAT_MAX_MESSAGES)
    }
    function chatMemoryOnly(messages) {
      return Array.isArray(messages) ? messages.filter((msg) => msg && (msg.role === 'user' || msg.role === 'pet')) : []
    }
    function parseChatCommand(raw) {
      const text = String(raw == null ? '' : raw).trim()
      if (!text.startsWith('/')) return null
      const match = text.match(/^\/([A-Za-z]+)(?:\s+([\s\S]*))?$/)
      if (!match) return { name: 'unknown', arg: '' }
      return { name: match[1].toLowerCase(), arg: (match[2] || '').trim() }
    }
    function isChatEasterEgg(raw) {
      const text = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim()
      return /^\S \S \S{3}$/u.test(text)
    }
    function normalizeOpenTarget(arg) {
      let target = String(arg == null ? '' : arg).trim()
      if (target.length >= 2 && ((target[0] === '"' && target[target.length - 1] === '"') || (target[0] === "'" && target[target.length - 1] === "'"))) {
        target = target.slice(1, -1).trim()
      }
      if (!target) return null
      if (/^https?:\/\//i.test(target)) {
        try { const url = new URL(target); if (url.protocol === 'http:' || url.protocol === 'https:') return { kind: 'url', url: url.href } } catch (error) { return null }
      }
      if (/^file:\/\//i.test(target)) return { kind: 'folder', path: target }
      if (/^(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?::\d+)?(?:[/?#].*)?$/i.test(target)) {
        try { return { kind: 'url', url: new URL(`https://${target}`).href } } catch (error) { return null }
      }
      if (/^localhost(?::\d+)?(?:[/?#].*)?$/i.test(target) || /^127\.0\.0\.1(?::\d+)?(?:[/?#].*)?$/i.test(target)) {
        try { return { kind: 'url', url: new URL(`http://${target}`).href } } catch (error) { return null }
      }
      return { kind: 'folder', path: target }
    }
    function searchPageUrl(query) { return `https://www.bing.com/search?q=${encodeURIComponent(String(query || '').trim().slice(0, 200))}` }
    function formatMusicSize(bytes) {
      if (bytes === null || bytes === undefined || bytes === '') return '-'
      const n = Number(bytes)
      if (!Number.isFinite(n) || n < 0) return '-'
      if (n < 1024) return `${Math.round(n)} B`
      if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10 * 1024 ? 1 : 0)} KB`
      return `${(n / 1024 / 1024).toFixed(1)} MB`
    }
    function formatPlaybackTime(seconds) {
      const value = Number(seconds)
      const total = Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
      const hours = Math.floor(total / 3600)
      const minutes = Math.floor((total % 3600) / 60)
      const secs = String(total % 60).padStart(2, '0')
      return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${secs}` : `${minutes}:${secs}`
    }
    function normalizeLibraryPlayerMode(value) {
      return LIBRARY_PLAYER_MODES.includes(value) ? value : 'list-loop'
    }
    function loadLibraryPlayerSettings() {
      try {
        const raw = JSON.parse(localStorage.getItem(LIBRARY_PLAYER_PREFS_KEY) || 'null')
        // Number(null) is 0: distinguish a deliberately saved 0% from a fresh
        // install (no settings object) which should start at full volume.
        const hasSavedVolume = Boolean(raw && typeof raw === 'object' && raw.volume !== null && raw.volume !== undefined && raw.volume !== '')
        const volume = hasSavedVolume ? Number(raw.volume) : 1
        return {
          mode: normalizeLibraryPlayerMode(raw && raw.mode),
          volume: Number.isFinite(volume) ? clamp(volume, 0, 1) : 1,
        }
      } catch (error) {
        return { mode: 'list-loop', volume: 1 }
      }
    }
    function saveLibraryPlayerSettings(settings) {
      try {
        localStorage.setItem(LIBRARY_PLAYER_PREFS_KEY, JSON.stringify({
          mode: normalizeLibraryPlayerMode(settings && settings.mode),
          volume: clamp(Number(settings && settings.volume), 0, 1) || 0,
        }))
      } catch (error) { /* playback preferences are best-effort */ }
    }
    // Turn a manually picked local image into the same compact square cover
    // format used by bundled songs. Any aspect ratio is centre-cropped, never
    // stretched, then resized to 512px WebP before it leaves this computer.
    async function prepareLibraryArtworkFile(file) {
      const mime = String(file && file.type || '').toLowerCase()
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(mime)) {
        const error = new Error('unsupported_artwork'); error.code = 'unsupported_artwork'; throw error
      }
      if (!file || !(file.size > 0)) { const error = new Error('empty_artwork'); error.code = 'empty_artwork'; throw error }
      if (file.size > LIBRARY_ARTWORK_UPLOAD_LIMIT) { const error = new Error('too_large'); error.code = 'too_large'; throw error }
      const objectUrl = URL.createObjectURL(file)
      try {
        const image = await new Promise((resolve, reject) => {
          const img = new Image()
          img.onload = () => resolve(img)
          img.onerror = () => { const error = new Error('bad_artwork_image'); error.code = 'bad_artwork_image'; reject(error) }
          img.src = objectUrl
        })
        const width = Number(image.naturalWidth || image.width)
        const height = Number(image.naturalHeight || image.height)
        if (!(width > 0 && height > 0)) { const error = new Error('bad_artwork_image'); error.code = 'bad_artwork_image'; throw error }
        const side = Math.min(width, height)
        const canvas = document.createElement('canvas')
        canvas.width = 512
        canvas.height = 512
        const context = canvas.getContext('2d')
        if (!context) { const error = new Error('bad_artwork_image'); error.code = 'bad_artwork_image'; throw error }
        context.imageSmoothingEnabled = true
        context.imageSmoothingQuality = 'high'
        context.drawImage(image, (width - side) / 2, (height - side) / 2, side, side, 0, 0, 512, 512)
        let dataUrl = canvas.toDataURL('image/webp', 0.9)
        if (!/^data:image\/webp;base64,/.test(dataUrl)) dataUrl = canvas.toDataURL('image/jpeg', 0.9)
        if (!/^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(dataUrl)) {
          const error = new Error('bad_artwork_image'); error.code = 'bad_artwork_image'; throw error
        }
        return dataUrl
      } finally {
        try { URL.revokeObjectURL(objectUrl) } catch (error) { /* ignore */ }
      }
    }
    function clampRhythmSpeed(value) {
      const n = Number(value)
      if (!Number.isFinite(n)) return RHYTHM_DEFAULT_SPEED
      return Math.round(clamp(n, 1, 6.5) * 10) / 10
    }
    function clampRhythmOffset(value) {
      if (value === null || value === undefined || value === '') return 0
      const n = Number(value)
      if (!Number.isFinite(n)) return 0
      return Math.round(clamp(n, -RHYTHM_OFFSET_LIMIT, RHYTHM_OFFSET_LIMIT))
    }
    function formatRhythmOffset(value) {
      const n = clampRhythmOffset(value)
      return n === 0 ? '0 ms' : `${n > 0 ? '+' : ''}${n} ms`
    }
    function rhythmFallSeconds(speed) {
      // "200 ÷ 流速": 200 centiseconds (2.00 s) at 1.0, 0.40 s at the 5.0 default.
      return 200 / (clampRhythmSpeed(speed) * 100)
    }
    function rhythmJudgement(deltaMs) {
      const value = Math.abs(Number(deltaMs))
      if (!Number.isFinite(value)) return 'lost'
      if (value <= RHYTHM_CRITICAL_MS + 1e-7) return 'critical'
      if (value <= RHYTHM_PERFECT_MS + 1e-7) return 'perfect'
      if (value <= RHYTHM_FAR_MS + 1e-7) return 'far'
      return 'lost'
    }
    function rhythmRating(score) {
      const value = Math.floor(Number(score) || 0)
      if (value >= 9900000) return 'EX+'
      if (value >= 9800000) return 'EX'
      if (value >= 9500000) return 'AA'
      if (value >= 9200000) return 'A'
      if (value >= 8900000) return 'B'
      if (value >= 8400000) return 'C'
      return 'D'
    }
    function computeRhythmScore(counts, totalNotes) {
      const critical = Math.max(0, Number(counts && counts.critical) || 0)
      const perfect = Math.max(0, Number(counts && counts.perfect) || 0)
      const far = Math.max(0, Number(counts && counts.far) || 0)
      const lost = Math.max(0, Number(counts && counts.lost) || 0)
      const judged = critical + perfect + far + lost
      const declaredTotal = Number(totalNotes)
      const total = Number.isFinite(declaredTotal) && declaredTotal > 0 ? Math.max(judged, declaredTotal) : judged
      if (total <= 0) return 0
      // Base pool is averaged over total notes. CP and Perfect earn full base;
      // Far earns half. Each Critical Perfect then adds the 1-point bonus.
      const weighted = critical + perfect + far * 0.5
      return Math.round(10000000 * weighted / total + critical)
    }
    function formatRhythmScore(score) {
      const value = Math.max(0, Math.round(Number(score) || 0))
      return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    }
    function normalizeRhythmChart(chart) {
      if (!chart || typeof chart !== 'object' || chart.columns !== 4 || !Array.isArray(chart.notes) || chart.notes.length === 0) return null
      const notes = chart.notes.map((note) => ({ time: Number(note.time), lane: Number(note.lane) }))
        .filter((note) => Number.isFinite(note.time) && note.time >= 0 && Number.isInteger(note.lane) && note.lane >= 0 && note.lane < 4)
      if (notes.length !== chart.notes.length) return null
      notes.sort((a, b) => a.time - b.time || a.lane - b.lane)
      return { ...chart, columns: 4, notes }
    }
    function createRhythmEngine(rawNotes) {
      const notes = (Array.isArray(rawNotes) ? rawNotes : []).map((note, index) => ({
        index, time: Number(note.time), lane: Number(note.lane), judgement: null,
      })).filter((note) => Number.isFinite(note.time) && Number.isInteger(note.lane) && note.lane >= 0 && note.lane < 4)
        .sort((a, b) => a.time - b.time || a.lane - b.lane).map((note, index) => ({ ...note, index }))
      const counts = { critical: 0, perfect: 0, far: 0, lost: 0 }
      let combo = 0
      let maxCombo = 0
      let pending = notes.length
      let expiryCursor = 0
      function score() { return computeRhythmScore(counts, notes.length) }
      function advance(timeSec) {
        const now = Number(timeSec)
        const lost = []
        if (!Number.isFinite(now)) return lost
        // Notes are sorted by time and gameplay time is monotonic. Move a cursor
        // only past notes whose ±window has actually elapsed, making each frame
        // O(newly-lost notes) instead of scanning the whole chart every frame.
        while (expiryCursor < notes.length) {
          const note = notes[expiryCursor]
          const deltaMs = (now - note.time) * 1000
          if (deltaMs <= RHYTHM_FAR_MS + 1e-7) break
          expiryCursor += 1
          if (note.judgement) continue
          note.judgement = 'lost'
          counts.lost += 1
          combo = 0
          pending -= 1
          lost.push({ note: { index: note.index, time: note.time, lane: note.lane }, kind: 'lost', deltaMs })
        }
        return lost
      }
      function hit(lane, timeSec) {
        const lost = advance(timeSec)
        const now = Number(timeSec)
        if (!Number.isFinite(now) || !Number.isInteger(lane) || lane < 0 || lane >= 4) return { lost, event: null }
        let best = null
        let bestAbs = Infinity
        for (const note of notes) {
          if (note.judgement || note.lane !== lane) continue
          const abs = Math.abs((now - note.time) * 1000)
          if (abs > RHYTHM_FAR_MS + 1e-7) continue
          if (abs < bestAbs - 1e-9 || (Math.abs(abs - bestAbs) <= 1e-9 && (!best || note.time < best.time))) {
            best = note
            bestAbs = abs
          }
        }
        if (!best) return { lost, event: null }
        const deltaMs = (now - best.time) * 1000
        const kind = rhythmJudgement(deltaMs)
        best.judgement = kind
        counts[kind] += 1
        pending -= 1
        if (kind === 'lost') combo = 0
        else {
          combo += 1
          if (combo > maxCombo) maxCombo = combo
        }
        return {
          lost,
          event: { note: { index: best.index, time: best.time, lane: best.lane }, kind, deltaMs, score: score(), combo, pending },
        }
      }
      function result() {
        const value = score()
        return { score: value, rating: rhythmRating(value), counts: { ...counts }, maxCombo, total: notes.length, pending }
      }
      return { notes, advance, hit, score, getCombo: () => combo, getCounts: () => ({ ...counts }), getPending: () => pending, result }
    }
    function loadRhythmScores() {
      try {
        if (typeof localStorage === 'undefined') return {}
        const raw = JSON.parse(localStorage.getItem(RHYTHM_SCORES_KEY) || '{}')
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
        const clean = {}
        for (const [id, value] of Object.entries(raw)) {
          if (typeof id !== 'string' || id.length > 100 || !value || typeof value !== 'object') continue
          const score = Number(value.score)
          if (!Number.isFinite(score) || score < 0) continue
          clean[id] = { score: Math.round(score), rating: rhythmRating(score) }
        }
        return clean
      } catch (error) { return {} }
    }
    function saveRhythmScores(scores) {
      try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(RHYTHM_SCORES_KEY, JSON.stringify(scores || {}))
      } catch (error) { /* private mode etc. */ }
    }
    function chooseFeedRunDir(treatX, currentX, roll = Math.random()) {
      // Horizontal direction determines the side-facing run sprite. When the
      // treat shares her current x, pick left/right at random (no bias).
      if (Math.abs(treatX - currentX) < 1) return roll < 0.5 ? 'left' : 'right'
      return treatX < currentX ? 'left' : 'right'
    }
    function loadChatMessages() {
      try {
        if (typeof localStorage === 'undefined') return []
        return cleanChatMessages(JSON.parse(localStorage.getItem(CHAT_KEY) || '[]'))
      } catch (error) { return [] }
    }
    function saveChatMessages(messages) {
      try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(CHAT_KEY, JSON.stringify(cleanChatMessages(messages)))
      } catch (error) { /* private mode etc. */ }
    }
    async function postChatMemory(messages) {
      const response = await fetch(CHAT_HISTORY_URL, {
        method: 'POST', credentials: 'same-origin', cache: 'no-store',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: chatMemoryOnly(cleanChatMessages(messages)) }),
      })
      let data = null
      try { data = await response.json() } catch (error) { /* handled below */ }
      if (!response.ok || !data || data.ok !== true) throw new Error('chat memory save failed')
      return data
    }
    function chatHash(text) {
      let hash = 2166136261
      for (let i = 0; i < text.length; i += 1) { hash ^= text.charCodeAt(i); hash = Math.imul(hash, 16777619) }
      return hash >>> 0
    }
    function pickChatReply(list, seed) { return list[chatHash(seed) % list.length] }
    function extractChatName(text) {
      const m = String(text).match(/(?:我叫|我的名字(?:是|叫)|(?:你可以|你就)叫我)\s*([\u4e00-\u9fffA-Za-z][\u4e00-\u9fffA-Za-z0-9_·]{0,11})/)
      if (!m) return ''
      const name = m[1].replace(/[呀啊哦啦呢吧嘛～~，。!?！？]+$/g, '')
      if (!name || /^(?:什么|啥|谁|哪|哪个|什么名|多少|怎么|哪里)/.test(name)) return ''
      return name
    }
    function chatRememberedName(history) {
      let name = ''
      if (!Array.isArray(history)) return name
      for (const msg of history) if (msg && msg.role === 'user' && typeof msg.text === 'string') {
        const found = extractChatName(msg.text)
        if (found) name = found
      }
      return name
    }
    function chatSimpleMath(text) {
      const m = text.match(/(?:^|[^0-9.])(-?\d+(?:\.\d+)?)\s*([+\-*/×÷])\s*(-?\d+(?:\.\d+)?)(?![0-9.])/)
      if (!m) return null
      const a = Number(m[1]); const b = Number(m[3]); const op = m[2]
      let value = null
      if (op === '+') value = a + b
      else if (op === '-') value = a - b
      else if (op === '*' || op === '×') value = a * b
      else if (b !== 0) value = a / b
      if (value === null || !Number.isFinite(value)) return null
      const result = Number.isInteger(value) ? String(value) : String(+value.toFixed(4))
      return { expression: `${m[1]} ${op === '*' ? '×' : op === '/' ? '÷' : op} ${m[3]}`, result }
    }
    function chatReplyEnglish(text) {
      if (/\b(?:who are you|what(?:'s| is) your name)\b/i.test(text)) return "I'm your little purple-haired, cat-eared window pet — the one you named! Right now I'm listening 极其 carefully."
      if (/\b(?:sad|tired|stress(?:ed)?|anxious|worried|cry(?:ing)?|upset|exhausted|lonely)\b/i.test(text)) return pickChatReply(["Awww… come here. I'm 极其 sorry you're feeling this way. Take your time; I'm right here with you.", 'You are doing 极其 well just by holding on. Let us take one slow breath together.'], text)
      if (/\b(?:thank(?:s| you)|thx)\b/i.test(text)) return "You're 极其 welcome! Chatting with you makes me 极其 happy."
      if (/\b(?:good night|goodnight|sleepy|going to sleep)\b/i.test(text)) return "Good night~ May your dreams be 极其 sweet. See you tomorrow!"
      if (/\b(?:love you|like you|miss you)\b/i.test(text)) return "Aww… I 极其 like you too! I'm 极其 happy to stay right here with you."
      if (/\b(?:hi|hello|hey|good morning|good evening)\b/i.test(text)) return pickChatReply(["Hi~ I'm 极其 happy to see you! What would you like to talk about?", "Hello there~ I'm listening 极其 attentively!"], text)
      if (/\b(?:api|model|ai|bot|robot)\b/i.test(text)) return "I'm a little local chat pet in your window — no outside API, so my replies stay simple. But I'm 极其 earnest with every word!"
      if (/\b(?:how are you|how do you feel)\b/i.test(text)) return "I'm feeling 极其 cheerful because you're here! How are you doing today?"
      if (/\b(?:joke|story)\b/i.test(text)) return "Why does a little star twinkle so brightly? Because it practiced blinking 极其 diligently~"
      return "I'm listening 极其 carefully! I'm a local window-side chat pet with simple keyword replies, so tell me a little more about how you feel today."
    }
    function composeChatReply(rawInput, options) {
      const text = String(rawInput == null ? '' : rawInput).replace(/\s+/g, ' ').trim().slice(0, CHAT_INPUT_LIMIT)
      if (!text) return '嗯？你还没说话呢～我极其耐心地等着你哦。'
      if (!/[\u4e00-\u9fff]/.test(text)) return chatReplyEnglish(text)
      const history = options && Array.isArray(options.history) ? options.history : []
      const givenName = extractChatName(text)
      const rememberedName = chatRememberedName(history)
      const math = chatSimpleMath(text)

      if (givenName) return `记住啦，你叫${givenName}～极其高兴认识你！我会好好记住的。`
      if (/(?:我叫什么|我叫啥|我的名字(?:叫|是)什么|知道.*名字|记得.*名字|猜猜我叫什么)/.test(text)) {
        return rememberedName ? `当然记得呀，你叫${rememberedName}～我极其用心地记着呢。` : '你还没告诉我你的名字呢～我极其好奇你叫什么呀。'
      }
      if (math) return `算出来啦：${math.expression} = ${math.result}～我这回算得极其认真吧？`
      if (/(?:你是谁|你叫什么|你叫啥|你的名字|你是什么|介绍一下你自己)/.test(text)) {
        return pickChatReply([
          '我是住在你窗口里的紫发猫耳小桌宠呀～你平时怎么叫我，我就答应呀。此刻我极其专心地听着你呢！',
          '我是会抖猫耳、会点头的窗口小桌宠～你喊我时，我都会极其开心地回应你！',
        ], text)
      }
      if (/(?:能做什么|会做什么|会什么|有什么功能|怎么玩|有哪些功能|可以做什么)/.test(text)) {
        return '我会点头、抖猫耳、陪你玩，还能在这里和你聊天～每次回复都极其认真哦！'
      }
      if (/(?:api|API|大模型|模型|人工智能|机器人|GPT|程序)/.test(text)) {
        return '我现在是纯本地的陪聊小桌宠，不调用外部 API，所以回答会比较简单～不过每句话我都会极其认真地对你说！'
      }
      if (/(?:累|疲惫|压力|难过|伤心|不开心|心烦|好烦|焦虑|害怕|委屈|想哭|崩溃|难受|心情不好|失眠)/.test(text)) {
        return pickChatReply([
          '抱抱你…听你这么说，我极其心疼。慢慢说，我一直在。',
          '辛苦啦。先深呼吸一下，不用急着振作，我会极其安静地陪着你。',
          '难过的时候不用硬撑呀～让我极其温柔地陪你待一会儿。',
          '累了就歇一歇吧～我会极其安静地守在你旁边，不吵你。',
        ], text)
      }
      if (/(?:好开心|太开心|真开心|高兴|快乐|太棒了|成功|通过|搞定|完成|赢啦|好消息|中奖|放假)/.test(text)) {
        return pickChatReply([
          '哇，太棒啦！我极其开心地为你撒花～快多告诉我一点！',
          '好耶！你开心的时候，我也极其高兴！今天真是闪闪发光的一天～',
        ], text)
      }
      if (/(?:谢谢|感谢|多谢|多亏你|辛苦了)/.test(text)) return '不用谢呀～能陪着你，我极其开心！'
      if (/(?:对不起|抱歉|我错了|不好意思)/.test(text)) return '没关系啦～你一道歉，我就极其爽快地原谅你啦。'
      if (/(?:晚安|去睡|睡觉|困了|好困)/.test(text)) return '晚安～愿你做一个极其甜的梦，明早见！'
      if (/(?:早安|早上好|上午好|中午好|下午好|晚上好|早呀|早啊)/.test(text)) return '早安～今天也要极其元气地出发呀！'
      if (/(?:在吗|在不在|在么|你还在吗|有人吗)/.test(text)) return '在呀在呀～我极其专注地守着你呢，有什么事都可以告诉我。'
      if (/(?:在干嘛|在干什么|干嘛呢|在做什么|忙什么|忙吗|你在做什么)/.test(text)) return '我在窗边等你来找我呀～现在极其认真地陪你聊天呢！'
      if (/(?:你好吗|你好不好|你开心吗|你高兴吗|你今天怎么样|你的心情|你还好吗)/.test(text)) return '见到你就极其开心啦！你今天过得怎么样？'
      if (/(?:喜欢我|爱我|想我吗|想不想我|想念你|我爱你|我喜欢你)/.test(text)) {
        return pickChatReply(['想呀想呀，极其想你！你一喊我就来啦～', '嘿嘿，当然喜欢呀，而且还是极其喜欢！我也极其开心能陪着你。'], text)
      }
      if (/(?:可爱|好看|漂亮|真棒|厉害|聪明|好棒|最棒|好乖|抱抱)/.test(text)) {
        return pickChatReply(['嘿嘿，被你夸得极其开心～你也超级棒呀！', '来啦来啦～给你一个极其温暖的抱抱！'], text)
      }
      if (/你.*(?:饿|吃(?:了|过|饭)?|饿不饿)/.test(text)) return '我刚刚吃过精神食粮啦～要是你投喂小鱼干，我会极其开心地啊呜一口！'
      if (/(?:吃|饿|饭|零食|奶茶|好吃|鱼干|早餐|午餐|晚餐)/.test(text)) return '说到吃的，我就极其来精神！你要记得好好吃饭哦～'
      if (/(?:天气|下雨|晴天|好冷|好热|下雪|刮风)/.test(text)) return '不管外面是晴是雨，我都极其愿意陪在你身边～出门记得看看天气哦。'
      if (/(?:工作|加班|写作业|学习|考试|代码|编程|bug|报错|项目|方案|论文|上线)/.test(text)) {
        return '辛苦啦～遇到难题先深呼吸，我会极其耐心地陪你一点点理清思路。'
      }
      if (/(?:讲|说|来).*(?:故事)|(?:讲|说|来).*(?:笑话|段子)|逗我开心|来点搞笑的/.test(text)) {
        if (/故事/.test(text)) return '从前有一颗小星星，碰到一个熬夜的小朋友，就极其温柔地每晚陪着她亮着。后来呀，小朋友也开始好好睡觉了～'
        return pickChatReply([
          '有一颗小星星为什么总是闪呀闪？因为它极其认真地练习过眨眼～',
          '小鱼干问我为什么这么亮，我说：因为今天极其开心呀！',
        ], text)
      }
      if (/(?:夸夸我|鼓励我|给我打气|给我加油|安慰我|我棒吗|我厉害吗)/.test(text)) {
        return '你超级棒！能坚持到现在，已经极其不容易啦～我会一直为你加油！'
      }
      if (/(?:无聊|好闲|陪我玩|玩什么|好无聊|没意思)/.test(text)) {
        return '那我们来玩吧！你来说一件今天的小事，我会极其认真地接住你的每一句话～'
      }
      if (/(?:几点了|现在时间|今天几号|今天几月|星期几|今天星期|现在几点)/.test(text)) {
        return '我没长看时间的小眼睛呀～你屏幕右下角应该能看到。不过和你聊天的每一刻，我都极其珍惜！'
      }
      if (/(?:你喜欢什么|喜欢吃什么|有什么爱好|喜欢玩什么)/.test(text)) return '我喜欢星空、小鱼干，还有和你聊天～最喜欢看你有精神的样子，极其可爱！'
      if (/(?:你几岁|你多大|多少岁了|你的年龄)/.test(text)) return '我是刚住进这个窗口不久的小桌宠～年龄嘛先保密，不过我极其好奇你今天过得怎么样！'
      if (/(?:帮我|帮忙|你可以帮我|你能帮)/.test(text)) {
        return '好呀，我很想帮你～不过我是窗口里的本地小桌宠，还不会操作你的文件或查资料。你可以把烦心事说给我听，我会极其认真地陪你想办法！'
      }
      if (/(?:你好|嗨|哈喽|hello|hi|hey|嗨嗨)/.test(text.toLowerCase())) {
        return pickChatReply([
          '你好呀～看到你，我极其开心！今天想聊点什么？',
          '嗨嗨～我在这儿呢，极其专心地等着你说话！',
          '来啦来啦～能和你打招呼，我极其高兴！',
        ], text)
      }
      if (/[?？]|(?:为什么|怎么|如何|是什么|是多少|能不能|可不可以|会不会|对不对)/.test(text)) {
        return '这个问题有点难住我啦…我现在是住在窗口里的本地陪聊版，查不了外面的资料，但我极其认真地听着呢。要不要再跟我说说你的想法？'
      }
      const snippet = text.length > 24 ? `${text.slice(0, 24)}…` : text
      return pickChatReply([
        `你说的「${snippet}」，我极其认真地听着呢～只是我现在还是本地陪聊版，太复杂的内容可能答不好。可以再多跟我说一点你的心情吗？`,
        `嗯嗯，「${snippet}」我记下啦～能听你分享这些，我极其开心。再多讲一点给我听好不好？`,
      ], text)
    }
    function replyToMessage(rawInput, options) {
      const reply = composeChatReply(rawInput, options)
      const spoken = String(reply == null ? '' : reply).trim()
      if (spoken.includes('极其')) return spoken
      return spoken ? `${spoken}～极其认真地对你说。` : '我极其认真地听着呢～'
    }

    const MODE_KEY = {
      thinking: 'activity.thinking', read: 'activity.read', write: 'activity.write',
      command: 'activity.command', search: 'activity.search', delegate: 'activity.delegate',
      waiting: 'activity.waiting', other: 'activity.other', celebrate: 'activity.celebrate',
      sad: 'activity.sad', sulk: 'activity.sulk', music: 'activity.music', play: 'activity.play',
    }

    // ---------------------------------------------------------------------
    // Small SVG artwork for controls, activity badges and particles
    // ---------------------------------------------------------------------
    function SvgIcon({ size = 18, children, filled = false, className }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true, focusable: 'false',
        fill: filled ? 'currentColor' : 'none',
        stroke: filled ? 'none' : 'currentColor',
        strokeWidth: filled ? undefined : 1.8,
        strokeLinecap: 'round', strokeLinejoin: 'round',
        className,
      }, children)
    }
    function IconHeart({ size = 18 } = {}) {
      return h(SvgIcon, { size, filled: true }, h('path', { d: 'M12 21s-7.5-4.6-9.5-9C1 8.6 3 5 6.8 5c2.1 0 3.7 1.1 4.6 2.5l.6 1 .6-1C13.5 6.1 15.1 5 17.2 5 21 5 23 8.6 21.5 12 19.5 16.4 12 21 12 21z' }))
    }
    function IconSparkle({ size = 18, className } = {}) {
      return h(SvgIcon, { size, filled: true, className }, h('path', { d: 'M12 2.2c.6 5.4 4.4 9.2 9.8 9.8-5.4.6-9.2 4.4-9.8 9.8-.6-5.4-4.4-9.2-9.8-9.8 5.4-.6 9.2-4.4 9.8-9.8Z' }))
    }
    function IconStar5({ size = 18 } = {}) {
      return h(SvgIcon, { size, filled: true }, h('path', { d: 'M12 2.5l2.9 6.1 6.7.8-5 4.6 1.3 6.6-5.9-3.3-5.9 3.3 1.3-6.6-5-4.6 6.7-.8L12 2.5Z' }))
    }
    function IconFish({ size = 18 } = {}) {
      return h(SvgIcon, { size, filled: true },
        h('path', { d: 'M2.5 12c2.7-3.6 6.9-4.5 10.3-1.9l4.7-3.3v10.4l-4.7-3.3C9.4 16.5 5.2 15.6 2.5 12Z' }),
        h('circle', { cx: 8, cy: 11.2, r: 1, fill: 'var(--dsw-alias-bg-overlay)' }))
    }
    function IconBook({ size = 18 } = {}) {
      return h(SvgIcon, { size },
        h('path', { d: 'M12 6.4C9.8 4.8 6.7 4.4 3.4 5.2v12.5c3.3-.8 6.4-.4 8.6 1.2 2.2-1.6 5.3-2 8.6-1.2V5.2c-3.3-.8-6.4-.4-8.6 1.2Z' }),
        h('path', { d: 'M12 6.4v12.5' }),
        h('path', { d: 'M6.2 8.6c1.4-.1 2.7.2 4 .8' }),
        h('path', { d: 'M6.2 11.8c1.4-.1 2.7.2 4 .8' }))
    }
    function IconPen({ size = 18 } = {}) {
      return h(SvgIcon, { size },
        h('path', { d: 'M4 20l4.2-1L19 8.3a2.1 2.1 0 0 0-3-3L5.2 16 4 20Z' }),
        h('path', { d: 'M14.2 6l3.8 3.8' }),
        h('path', { d: 'M11.5 20H20' }))
    }
    function IconTerminal({ size = 18 } = {}) {
      return h(SvgIcon, { size },
        h('rect', { x: 3, y: 4.5, width: 18, height: 15, rx: 3 }),
        h('path', { d: 'M7 9l3.2 3L7 15' }),
        h('path', { className: 'sp-caret', d: 'M12.5 15H17' }))
    }
    function IconSearch({ size = 18 } = {}) {
      return h(SvgIcon, { size },
        h('circle', { cx: 10.5, cy: 10.5, r: 6.2 }),
        h('path', { d: 'M15.3 15.3L21 21' }))
    }
    function IconDots({ size = 18 } = {}) {
      return h(SvgIcon, { size, filled: true },
        h('circle', { className: 'sp-dot sp-dot-1', cx: 6, cy: 12, r: 1.7 }),
        h('circle', { className: 'sp-dot sp-dot-2', cx: 12, cy: 12, r: 1.7 }),
        h('circle', { className: 'sp-dot sp-dot-3', cx: 18, cy: 12, r: 1.7 }))
    }
    function IconClones({ size = 18 } = {}) {
      return h(SvgIcon, { size, filled: true },
        h('path', { d: 'M9 3.4c.4 3.1 2.5 5.2 5.6 5.6-3.1.4-5.2 2.5-5.6 5.6C8.6 11.5 6.5 9.4 3.4 9 6.5 8.6 8.6 6.5 9 3.4Z' }),
        h('path', { d: 'M17.2 10.5c.3 2.2 1.8 3.7 4 4-2.2.3-3.7 1.8-4 4-.3-2.2-1.8-3.7-4-4 2.2-.3 3.7-1.8 4-4Z' }),
        h('circle', { cx: 19.2, cy: 4.8, r: 1.1 }))
    }
    function IconBell({ size = 18 } = {}) {
      return h(SvgIcon, { size },
        h('path', { d: 'M6 17h12l-1.5-2.1V10a4.5 4.5 0 0 0-9 0v4.9L6 17Z' }),
        h('path', { d: 'M10 20a2.2 2.2 0 0 0 4 0' }))
    }
    function IconCloud({ size = 18 } = {}) {
      return h(SvgIcon, { size }, h('path', { d: 'M7 18.5h10a4 4 0 0 0 .8-7.9A5.8 5.8 0 0 0 6.6 9.8 4.4 4.4 0 0 0 7 18.5Z' }))
    }
    function IconSteam({ size = 18 } = {}) {
      return h(SvgIcon, { size }, h('path', { d: 'M8 3.5c-1.5 2 1.5 3 0 5M12 2c-1.5 2 1.5 3 0 5M16 3.5c-1.5 2 1.5 3 0 5' }))
    }
    function IconPlay({ size = 18 } = {}) {
      return h(SvgIcon, { size, filled: true }, h('path', { d: 'M8 5.5v13l11-6.5-11-6.5Z' }))
    }
    function IconHome({ size = 18 } = {}) {
      return h(SvgIcon, { size }, h('path', { d: 'M3.5 11 12 4l8.5 7M5.5 9.5V20h13V9.5M10 20v-5h4v5' }))
    }
    function IconReset({ size = 18 } = {}) {
      return h(SvgIcon, { size }, h('path', { d: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5' }))
    }
    function IconEllipsis({ size = 18 } = {}) {
      return h(SvgIcon, { size, filled: true },
        h('circle', { cx: 5.5, cy: 12, r: 1.8 }),
        h('circle', { cx: 12, cy: 12, r: 1.8 }),
        h('circle', { cx: 18.5, cy: 12, r: 1.8 }))
    }
    function IconTuck({ size = 18 } = {}) {
      return h(SvgIcon, { size }, h('path', { d: 'M4 12.5 6.5 10h11L20 12.5M5 12.5V20h14v-7.5M12 3v7M9.5 7.5 12 10l2.5-2.5' }))
    }
    function IconChat({ size = 18 } = {}) {
      return h(SvgIcon, { size },
        h('path', { d: 'M4 5.5h16v10.5H9l-5 4V5.5Z' }),
        h('circle', { cx: 8.5, cy: 11, r: 1 }), h('circle', { cx: 12, cy: 11, r: 1 }), h('circle', { cx: 15.5, cy: 11, r: 1 }))
    }
    function IconSend({ size = 18 } = {}) {
      return h(SvgIcon, { size }, h('path', { d: 'M3.5 11.2 21 3.5l-6 17-4.2-6.9-7.3-2.4ZM10.8 13.6 21 3.5' }))
    }
    function IconClose({ size = 18 } = {}) {
      return h(SvgIcon, { size }, h('path', { d: 'M6 6l12 12M18 6 6 18' }))
    }
    function IconNodMark({ size = 22 } = {}) {
      return h(SvgIcon, { size }, h('path', { d: 'M5 5l7 6 7-6M5 12l7 6 7-6' }))
    }
    function IconMusic({ size = 18 } = {}) {
      return h(SvgIcon, { size },
        h('path', { d: 'M9 18V5l10-2v13' }),
        h('circle', { cx: 6, cy: 18, r: 3 }), h('circle', { cx: 16, cy: 16, r: 3 }))
    }
    function IconPause({ size = 18 } = {}) {
      return h(SvgIcon, { size, filled: true },
        h('rect', { x: 6, y: 5, width: 4.2, height: 14, rx: 1.2 }),
        h('rect', { x: 13.8, y: 5, width: 4.2, height: 14, rx: 1.2 }))
    }
    function IconPrevious({ size = 18 } = {}) {
      return h(SvgIcon, { size, filled: true },
        h('rect', { x: 5, y: 5.5, width: 2.5, height: 13, rx: 1 }),
        h('path', { d: 'M18.5 5.8v12.4L8.5 12l10-6.2Z' }))
    }
    function IconNext({ size = 18 } = {}) {
      return h(SvgIcon, { size, filled: true },
        h('rect', { x: 16.5, y: 5.5, width: 2.5, height: 13, rx: 1 }),
        h('path', { d: 'M5.5 5.8v12.4L15.5 12l-10-6.2Z' }))
    }
    function IconShuffle({ size = 18 } = {}) {
      return h(SvgIcon, { size },
        h('path', { d: 'M3 7h3.2c5 0 7 10 12 10H21M18 14l3 3-3 3' }),
        h('path', { d: 'M3 17h3.2c1.8 0 3.3-1.2 4.5-2.8M14.4 9.3C15.4 8.1 16.6 7 18.4 7H21M18 4l3 3-3 3' }))
    }
    function IconRepeat({ size = 18, one = false } = {}) {
      return h(SvgIcon, { size },
        h('path', { d: 'M17 2.5 20 5.5l-3 3M4 11V9a3.5 3.5 0 0 1 3.5-3.5H20M7 21.5l-3-3 3-3M20 13v2a3.5 3.5 0 0 1-3.5 3.5H4' }),
        one ? h('path', { d: 'M11.2 10.8l1.7-1.1v4.9' }) : null)
    }
    function IconVolume({ size = 18 } = {}) {
      return h(SvgIcon, { size },
        h('path', { d: 'M4 9.3h3.7L12.5 5v14l-4.8-4.3H4V9.3Z' }),
        h('path', { d: 'M15.5 9.2a4 4 0 0 1 0 5.6M18 6.7a7.4 7.4 0 0 1 0 10.6' }))
    }

    const ACTIVITY_ICON = {
      read: IconBook, write: IconPen, command: IconTerminal, search: IconSearch,
      thinking: IconDots, delegate: IconClones, waiting: IconBell, celebrate: IconStar5,
      sad: IconCloud, sulk: IconSteam, other: IconSparkle, music: IconMusic, play: IconPlay,
    }
    const PARTICLE_ICON = { heart: IconHeart, star: IconSparkle, fish: IconFish }

    // ---------------------------------------------------------------------
    // Geometry, preferences and tiny hooks
    // ---------------------------------------------------------------------
    function clamp(value, min, max) { return Math.max(min, Math.min(max, value)) }
    function pick(n) { return 1 + Math.floor(Math.random() * n) }
    function pickLine(t, prefix, count) { return t(`${prefix}.${pick(count)}`) }

    function widthFor(size, vw) {
      if (size === 'S') return Math.round(clamp(vw * 0.088, 132, 170))
      if (size === 'L') return Math.round(clamp(vw * 0.152, 220, 300))
      return Math.round(clamp(vw * 0.118, 168, 232))
    }
    function bottomPadFor(vh) { return Math.round(clamp(vh * 0.095, 64, 128)) }
    const TOP_PAD = 78
    const SIDE_PAD = 12
    const ART_RATIO = ART_H / ART_W

    function defaultPrefs() { return { xPct: 1, yPct: 1, size: 'M', greeted: false, collapsed: false, nookX: null, nookY: null, rhythmSpeed: RHYTHM_DEFAULT_SPEED, rhythmOffsetMs: 0 } }
    function loadPrefs() {
      const prefs = defaultPrefs()
      try {
        if (typeof localStorage === 'undefined') return prefs
        const raw = JSON.parse(localStorage.getItem(PREFS_KEY) || 'null')
        if (raw && typeof raw === 'object') {
          if (typeof raw.xPct === 'number' && Number.isFinite(raw.xPct)) prefs.xPct = clamp(raw.xPct, 0, 1)
          if (typeof raw.yPct === 'number' && Number.isFinite(raw.yPct)) prefs.yPct = clamp(raw.yPct, 0, 1)
          if (raw.size === 'S' || raw.size === 'M' || raw.size === 'L') prefs.size = raw.size
          if (raw.greeted === true) prefs.greeted = true
          if (raw.collapsed === true) prefs.collapsed = true
          if (typeof raw.nookX === 'number' && Number.isFinite(raw.nookX)
            && typeof raw.nookY === 'number' && Number.isFinite(raw.nookY)) {
            prefs.nookX = raw.nookX
            prefs.nookY = raw.nookY
          }
          if (typeof raw.rhythmSpeed === 'number' && Number.isFinite(raw.rhythmSpeed)) prefs.rhythmSpeed = clampRhythmSpeed(raw.rhythmSpeed)
          if (typeof raw.rhythmOffsetMs === 'number' && Number.isFinite(raw.rhythmOffsetMs)) prefs.rhythmOffsetMs = clampRhythmOffset(raw.rhythmOffsetMs)
        }
      } catch (error) { /* a broken preference just falls back to defaults */ }
      return prefs
    }
    function savePrefs(prefs) {
      try { if (typeof localStorage !== 'undefined') localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)) } catch (error) { /* private mode etc. */ }
    }

    function useViewport() {
      const [viewport, setViewport] = React.useState(() => ({
        w: (typeof window !== 'undefined' && window.innerWidth) || 1440,
        h: (typeof window !== 'undefined' && window.innerHeight) || 900,
      }))
      React.useEffect(() => {
        let raf = 0
        const onResize = () => {
          cancelAnimationFrame(raf)
          raf = requestAnimationFrame(() => setViewport({ w: window.innerWidth, h: window.innerHeight }))
        }
        window.addEventListener('resize', onResize)
        return () => { window.removeEventListener('resize', onResize); cancelAnimationFrame(raf) }
      }, [])
      return viewport
    }
    function selectPending(snapshot) {
      for (const status of snapshot.values()) if (status && status.pendingInteraction) return true
      return false
    }

    // ---------------------------------------------------------------------
    // Styles (component-scoped .sp-* classes; host tokens for all chrome)
    // ---------------------------------------------------------------------
    const CSS = `
.sp-layer { position: fixed; inset: 0; pointer-events: none; overflow: visible; font-family: inherit; color: var(--dsw-alias-label-primary); z-index: 40; }
.sp-layer *, .sp-layer *::before, .sp-layer *::after { box-sizing: border-box; }
.sp-root { position: absolute; pointer-events: none; }
.sp-rig { position: absolute; inset: 0; pointer-events: none; user-select: none; -webkit-user-select: none; touch-action: none; outline: none; z-index: 2; transform: rotate(var(--sp-tilt, 0deg)); transform-origin: 50% 64%; transition: transform .24s cubic-bezier(.2,.8,.2,1); -webkit-tap-highlight-color: transparent; }
.sp-hit { position: absolute; pointer-events: auto; cursor: grab; background: transparent; border-radius: 48%; }
.sp-hit-head { left: 15%; top: 2%; width: 70%; height: 43%; border-radius: 48% 48% 44% 44%; }
.sp-hit-body { left: 6%; top: 34%; width: 88%; height: 39%; border-radius: 48%; }
.sp-hit-legs { left: 20%; top: 67%; width: 60%; height: 31%; border-radius: 42% 42% 45% 45%; }
.sp-rig.is-dragging .sp-hit { cursor: grabbing; }
.sp-rig.is-dragging { transition: none; }
.sp-rig:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 4px; border-radius: 20px; }
.sp-reaction, .sp-sway, .sp-bob, .sp-breath { width: 100%; height: 100%; transform-origin: 50% 88%; }
.sp-breath { position: relative; filter: drop-shadow(0 12px 14px rgba(9,6,36,.34)); }
.sp-art { display: block; width: 100%; height: 100%; object-fit: contain; user-select: none; -webkit-user-drag: none; pointer-events: none; will-change: transform; }
.sp-art-base { position: relative; z-index: 0; }
.sp-ear { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; z-index: 1; pointer-events: none; will-change: transform; }
.sp-ear-left { transform-origin: 28.26% 16.32%; animation: sp-ear-left 5.4s ease-in-out infinite; }
.sp-ear-right { transform-origin: 61.90% 11.32%; animation: sp-ear-right 6.3s ease-in-out -2.1s infinite; }
.sp-rig.is-dragging .sp-breath { filter: drop-shadow(0 22px 18px rgba(7,5,30,.32)) drop-shadow(0 0 22px rgba(154,126,255,.30)); }
.sp-rig.is-dragging .sp-sway, .sp-rig.is-dragging .sp-bob, .sp-rig.is-dragging .sp-breath { animation-play-state: paused; }

/* Idle: slow breathing sway. */
.sp-mode-idle .sp-sway { animation: sp-sway 7.4s ease-in-out infinite; }
.sp-mode-idle .sp-bob { animation: sp-bob 4.8s ease-in-out infinite; }
.sp-mode-idle .sp-breath { animation: sp-breathe 4.8s ease-in-out infinite; }
.sp-mode-thinking .sp-sway { animation: sp-sway-small 4.6s ease-in-out infinite; }
.sp-mode-thinking .sp-bob { animation: sp-bob 2.3s ease-in-out infinite; }
.sp-mode-read .sp-sway { animation: sp-read-sway 3.8s ease-in-out infinite; }
.sp-mode-read .sp-bob { animation: sp-bob 3.5s ease-in-out infinite; }
.sp-mode-write .sp-sway { animation: sp-write-sway .9s ease-in-out infinite; }
.sp-mode-write .sp-bob { animation: sp-bob 1.35s ease-in-out infinite; }
.sp-mode-command .sp-sway { animation: sp-sway 1.5s ease-in-out infinite; }
.sp-mode-command .sp-bob { animation: sp-bob .9s ease-in-out infinite; }
.sp-mode-search .sp-sway { animation: sp-search-sway 2.8s ease-in-out infinite; }
.sp-mode-search .sp-bob { animation: sp-bob 2.1s ease-in-out infinite; }
.sp-mode-delegate .sp-sway { animation: sp-sway-small 3.2s ease-in-out infinite; }
.sp-mode-delegate .sp-bob { animation: sp-bob 1.5s ease-in-out infinite; }
.sp-mode-waiting .sp-sway { animation: sp-sway 1.8s ease-in-out infinite; }
.sp-mode-waiting .sp-bob { animation: sp-wait-bob 1.4s ease-in-out infinite; }
.sp-mode-celebrate .sp-sway { animation: sp-celebrate-sway .95s ease-in-out infinite; }
.sp-mode-celebrate .sp-bob { animation: sp-jump .72s cubic-bezier(.3,.7,.3,1) infinite; }
.sp-mode-sad .sp-sway { animation: sp-sad-sway 4s ease-in-out infinite; }
.sp-mode-sad .sp-bob { animation: sp-sad-bob 4s ease-in-out infinite; }
.sp-mode-sad .sp-breath { filter: saturate(.84) brightness(.97) drop-shadow(0 10px 12px rgba(9,6,36,.30)); }
.sp-mode-sulk .sp-sway { animation: sp-sulk-sway .18s linear infinite; }
.sp-mode-sulk .sp-bob { animation: sp-sulk-bob .24s linear infinite; }
.sp-mode-sulk .sp-breath { filter: saturate(1.24) contrast(1.03) drop-shadow(0 0 16px rgba(255,83,124,.82)) drop-shadow(0 0 34px rgba(255,62,98,.42)); }
/* Music playing on the computer: the headphone pose sways left/right in place. */
.sp-mode-music .sp-sway { animation: sp-music-sway 1.08s ease-in-out infinite alternate; transform-origin: 50% 94%; will-change: transform; }
.sp-mode-music .sp-bob { animation: none; }
.sp-mode-music .sp-breath { animation: sp-breathe 2.7s ease-in-out infinite; filter: drop-shadow(0 12px 14px rgba(9,6,36,.34)) drop-shadow(0 0 16px rgba(154,126,255,.28)); }
/* Play mode: the DJ pose keeps a light, steady groove. */
.sp-mode-play .sp-sway { animation: sp-sway 1.25s ease-in-out infinite; transform-origin: 50% 94%; }
.sp-mode-play .sp-bob { animation: sp-bob .72s ease-in-out infinite; }
.sp-mode-play .sp-breath { filter: drop-shadow(0 12px 14px rgba(9,6,36,.34)) drop-shadow(0 0 16px rgba(154,126,255,.24)); }
.sp-react-pat { animation: sp-pat-bounce .62s cubic-bezier(.3,.7,.3,1); }
.sp-react-jolt { animation: sp-poke-jolt .38s ease-in-out; }
.sp-react-hop { animation: sp-play-hop .86s cubic-bezier(.3,.7,.3,1); }
.sp-react-nom { animation: sp-nom .62s ease-in-out; }
.sp-react-nod { animation: sp-nod-body 1.15s cubic-bezier(.3,.7,.3,1); }

/* Gesture badge that makes the nod read clearly on a single illustration. */
.sp-gesture { position: absolute; top: 18%; z-index: 7; pointer-events: none; filter: drop-shadow(0 3px 7px rgba(10,7,35,.32)); transform-origin: 50% 85%; }
.sp-gesture svg { display: block; width: 100%; height: 100%; }
.sp-gesture-nod { width: 24px; height: 24px; top: 10%; color: #d8c8ff; animation: sp-nod-mark 1.15s ease-in-out; }

/* Activity pill. */
.sp-activity { position: absolute; top: 15%; right: calc(100% + 8px); left: auto; z-index: 5; pointer-events: none; display: inline-flex; align-items: center; gap: 5px; padding: 5px 9px 5px 6px; border-radius: 999px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary); font-size: 11.5px; font-weight: 600; line-height: 1; letter-spacing: .02em; white-space: nowrap; box-shadow: 0 4px 14px rgba(10,7,35,.16); backdrop-filter: blur(8px); }
.sp-on-left .sp-activity { right: auto; left: calc(100% + 8px); }
.sp-activity-icon { width: 18px; height: 18px; display: grid; place-items: center; color: var(--dsw-alias-brand-primary); flex: none; }
.sp-activity-icon svg { display: block; }
.sp-act-read svg { animation: sp-icon-tilt 1.5s ease-in-out infinite; }
.sp-act-write svg { animation: sp-icon-write .55s ease-in-out infinite; }
.sp-act-command svg { animation: sp-icon-bob 1s ease-in-out infinite; }
.sp-act-command .sp-caret { animation: sp-blink .8s steps(2, end) infinite; }
.sp-act-search svg { animation: sp-icon-search 1.7s ease-in-out infinite; }
.sp-dot { animation: sp-dot-pulse 1.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.sp-dot-2 { animation-delay: .16s; }
.sp-dot-3 { animation-delay: .32s; }
.sp-act-thinking svg { animation: sp-icon-bob 1.9s ease-in-out infinite; }
.sp-act-delegate svg { animation: sp-icon-pulse 1.15s ease-in-out infinite; }
.sp-act-celebrate svg { animation: sp-spin 2.6s linear infinite; }
.sp-act-sad svg { animation: sp-icon-droop 2.6s ease-in-out infinite; }
.sp-act-waiting svg { animation: sp-bell-ring 1.6s ease-in-out infinite; transform-origin: 50% 16%; }
.sp-act-other svg { animation: sp-spin 4.2s linear infinite; }

/* Custom ornate speech bubble. The supplied skin includes a small portrait
   and bubble panel; mirror it on the right so the portrait/tail stay on the
   pet's side, while keeping the text layer unmirrored. */
.sp-bubble { position: absolute; right: 4px; bottom: calc(100% + 5px); z-index: 6; width: min(260px, calc(100vw - 24px)); aspect-ratio: 1280 / 540; padding: 0; margin: 0; border: 0; border-radius: 0; background: none; box-shadow: none; color: #4b3484; font-size: 13.25px; line-height: 1.45; letter-spacing: .005em; white-space: normal; overflow-wrap: anywhere; pointer-events: none; filter: drop-shadow(0 9px 18px rgba(10,7,35,.28)); transform-origin: 88% 100%; animation: sp-bubble-in .24s cubic-bezier(.2,.9,.3,1.2) both; }
.sp-bubble-art { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: contain; user-select: none; -webkit-user-drag: none; transform: scaleX(-1); pointer-events: none; }
.sp-bubble-text { position: absolute; left: 5.5%; right: 53.1%; top: 15%; bottom: 22.5%; display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 600; line-height: 1.45; text-wrap: balance; text-shadow: 0 1px 0 rgba(255,255,255,.7); }
.sp-on-left .sp-bubble { right: auto; left: 4px; transform-origin: 12% 100%; }
.sp-on-left .sp-bubble-art { transform: none; }
.sp-on-left .sp-bubble-text { left: 53.1%; right: 5.5%; }

/* Tiny subagent clones. */
.sp-clone { position: absolute; z-index: 1; pointer-events: none; transform-origin: 50% 80%; animation: sp-clone-bob 2.5s ease-in-out infinite; animation-delay: var(--sp-delay, 0s); filter: drop-shadow(0 5px 8px rgba(10,7,40,.28)); opacity: .96; }
.sp-clone img { display: block; width: 100%; height: auto; user-select: none; -webkit-user-drag: none; }
.sp-clone-more { position: absolute; z-index: 4; pointer-events: none; padding: 3px 6px; border-radius: 999px; background: var(--dsw-alias-bg-overlay); border: 1px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-weight: 700; line-height: 1.2; box-shadow: 0 3px 9px rgba(10,7,35,.16); }

/* Fixed sparkles + sulk steam. */
.sp-spark { position: absolute; z-index: 1; pointer-events: none; width: 14px; height: 14px; color: #ffe29a; filter: drop-shadow(0 0 6px rgba(255,224,150,.55)); animation: sp-twinkle 3.4s ease-in-out infinite; }
.sp-spark svg { display: block; width: 100%; height: 100%; }
.sp-spark-1 { left: -5%; top: 22%; width: 16px; height: 16px; animation-delay: -.7s; }
.sp-spark-2 { right: 0%; top: 9%; width: 13px; height: 13px; color: #d7c8ff; animation-delay: -1.8s; }
.sp-spark-3 { left: 3%; top: 55%; width: 10px; height: 10px; color: #b9e8ff; animation-delay: -2.6s; }
.sp-m-sulk .sp-spark, .sp-m-sad .sp-spark { display: none; }
.sp-steam { display: none; position: absolute; z-index: 3; left: 26%; top: 1%; width: 48%; height: 24%; pointer-events: none; }
.sp-m-sulk .sp-steam { display: block; }
.sp-steam span { position: absolute; bottom: 0; width: 15px; height: 15px; border-radius: 50%; background: #ffd1df; opacity: 0; box-shadow: 5px -2px 0 -2px #ffd1df, -4px -3px 0 -3px #ffd1df; animation: sp-steam-rise 1.5s ease-out infinite; }
.sp-steam span:nth-child(1) { left: 8%; animation-delay: 0s; }
.sp-steam span:nth-child(2) { left: 44%; animation-delay: .5s; }
.sp-steam span:nth-child(3) { left: 76%; animation-delay: .95s; }

/* Particle layer. */
.sp-particle { position: absolute; z-index: 8; left: 0; top: 0; pointer-events: none; opacity: 0; animation: sp-particle-rise var(--sp-dur, 1500ms) cubic-bezier(.2,.7,.3,1) var(--sp-delay, 0ms) forwards; filter: drop-shadow(0 2px 5px rgba(23,12,60,.28)); }
.sp-particle svg { display: block; width: 100%; height: 100%; }
.sp-particle[data-kind="heart"] { color: #ff8fc7; }
.sp-particle[data-kind="star"] { color: #ffe389; }
.sp-particle[data-kind="fish"] { color: #9fe1ff; }

/* Interactive feeding: treat cursor, placed whale, walking and hugging pose. */
.sp-feed-catcher { position: fixed; inset: 0; z-index: 35; pointer-events: auto; cursor: none !important; touch-action: none; }
.sp-feed-cursor { position: fixed; z-index: 36; width: 90px; height: auto; max-width: none; pointer-events: none; user-select: none; -webkit-user-drag: none; transform: translate(-50%, -50%) rotate(-6deg); filter: drop-shadow(0 6px 8px rgba(5,14,40,.34)); animation: sp-feed-float .62s ease-in-out infinite alternate; will-change: left, top; }
.sp-feed-treat { position: fixed; z-index: 0; width: 90px; height: auto; max-width: none; pointer-events: none; user-select: none; -webkit-user-drag: none; transform: translate(-50%, -50%); filter: drop-shadow(0 6px 8px rgba(5,14,40,.32)); animation: sp-feed-drop .32s cubic-bezier(.2,.9,.3,1.2) both; }
.sp-feed-hint { position: fixed; z-index: 37; left: 50%; bottom: 26px; transform: translateX(-50%); pointer-events: none; max-width: calc(100vw - 24px); padding: 7px 12px; border-radius: 999px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 12px; font-weight: 600; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; box-shadow: 0 6px 20px rgba(10,7,35,.26); backdrop-filter: blur(10px); animation: sp-menu-in .16s ease-out both; }
.sp-root.sp-feed-walking .sp-sway, .sp-root.sp-feed-walking .sp-bob, .sp-root.sp-feed-walking .sp-breath { animation: none; }
.sp-root.sp-feed-walking .sp-art-run { position: absolute; top: 0; left: 50%; height: 100%; width: auto; max-width: none; transform: translateX(-50%); object-fit: contain; }
.sp-root.sp-feed-eating .sp-sway, .sp-root.sp-feed-eating .sp-bob { animation: none; }
.sp-root.sp-feed-eating .sp-breath { animation: sp-feed-chomp 1.9s ease-in-out both; transform-origin: 50% 84%; }
.sp-root.sp-feed-busy .sp-hit { pointer-events: none; }
.sp-root.sp-feed-busy .sp-menu-btn { opacity: 0 !important; pointer-events: none !important; }

/* Hover/focus menu handle, tucked-away restore chip and screen-reader status. */
.sp-menu-btn { position: absolute; right: 0; bottom: 2px; z-index: 9; width: 29px; height: 29px; padding: 0; display: grid; place-items: center; pointer-events: none; opacity: 0; transform: translateY(2px); cursor: pointer; border-radius: 50%; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary); box-shadow: 0 4px 12px rgba(10,7,35,.20); transition: opacity .16s ease, transform .16s ease, background-color .16s ease; backdrop-filter: blur(8px); }
.sp-menu-btn svg { display: block; }
.sp-rig:hover ~ .sp-menu-btn, .sp-menu-btn:hover, .sp-root:focus-within .sp-menu-btn, .sp-menu-btn:focus-visible, .sp-menu-btn[aria-expanded="true"] { opacity: 1; pointer-events: auto; transform: translateY(0); }
.sp-menu-btn:hover { background: color-mix(in srgb, var(--dsw-alias-bg-overlay) 82%, var(--dsw-alias-brand-primary)); }
.sp-menu-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sp-restore { position: fixed; display: block; width: clamp(96px, 6.6vw, 124px); aspect-ratio: 480 / 426; padding: 0; border: 0; border-radius: 16px; background: transparent; color: inherit; font: inherit; line-height: 0; cursor: grab; pointer-events: auto; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-appearance: none; appearance: none; filter: drop-shadow(0 8px 16px rgba(10,7,35,.32)); transition: transform .2s cubic-bezier(.2,.8,.2,1), filter .22s ease; transform-origin: 50% 88%; }
.sp-nook-art { display: block; width: 100%; height: 100%; object-fit: contain; user-select: none; -webkit-user-drag: none; pointer-events: none; }
.sp-restore:hover { transform: translateY(-2px) scale(1.025); filter: drop-shadow(0 11px 18px rgba(10,7,35,.38)); }
.sp-restore:active { transform: translateY(0) scale(.985); }
.sp-restore.is-dragging { cursor: grabbing; transition: none; transform: none; filter: drop-shadow(0 8px 16px rgba(10,7,35,.32)); }
.sp-restore:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 4px; }
.sp-sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }

/* Context menu. */
.sp-menu { position: fixed; z-index: 30; width: 212px; padding: 6px; border-radius: 14px; background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary); border: 1px solid var(--dsw-alias-border-l2); box-shadow: 0 16px 42px rgba(6,6,26,.32), 0 2px 8px rgba(6,6,26,.18); backdrop-filter: blur(16px); pointer-events: auto; font-family: inherit; font-size: 13px; line-height: 1.2; animation: sp-menu-in .15s ease-out both; }
.sp-menu-item { appearance: none; border: 0; background: transparent; width: 100%; display: flex; align-items: center; gap: 9px; padding: 8px 9px; border-radius: 9px; color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; line-height: 1.25; cursor: pointer; text-align: left; }
.sp-menu-item:hover, .sp-menu-item:focus-visible { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent); outline: none; }
.sp-menu-item:focus-visible { box-shadow: inset 0 0 0 1px var(--dsw-alias-brand-primary); }
.sp-mi { width: 20px; height: 20px; display: grid; place-items: center; flex: none; color: var(--dsw-alias-brand-primary); }
.sp-mi svg { display: block; }
.sp-menu-sep { height: 1px; margin: 5px 6px; background: var(--dsw-alias-border-l1); }
.sp-size-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 3px 9px 3px 11px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.sp-size-options { display: inline-flex; padding: 2px; gap: 2px; border-radius: 9px; background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); }
.sp-size-btn { appearance: none; border: 0; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; line-height: 1; min-width: 32px; padding: 7px 8px; border-radius: 7px; cursor: pointer; }
.sp-size-btn:hover { color: var(--dsw-alias-label-primary); }
.sp-size-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }
.sp-size-btn[aria-checked="true"] { background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); box-shadow: 0 1px 4px rgba(10,8,30,.15); font-weight: 700; }

/* Chat companion panel. */
.sp-chat { position: fixed; z-index: 28; display: flex; flex-direction: column; width: min(340px, calc(100vw - 24px)); height: min(464px, calc(100vh - 24px)); pointer-events: auto; overflow: hidden; border-radius: 20px; border: 1px solid var(--dsw-alias-border-l2); background: color-mix(in srgb, var(--dsw-alias-bg-overlay) 92%, #5b43a0 8%); color: var(--dsw-alias-label-primary); box-shadow: 0 18px 48px rgba(6,6,26,.34), 0 2px 9px rgba(6,6,26,.18); backdrop-filter: blur(18px); animation: sp-chat-in .2s cubic-bezier(.2,.9,.3,1.1) both; font-family: inherit; }
.sp-chat::before { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(150deg, rgba(142,110,255,.16), transparent 36%, rgba(255,190,230,.05)); }
.sp-chat > * { position: relative; z-index: 1; }
.sp-chat-head { display: flex; align-items: center; gap: 9px; flex: none; padding: 11px 10px 10px 13px; border-bottom: 1px solid var(--dsw-alias-border-l1); background: color-mix(in srgb, var(--dsw-alias-bg-overlay) 84%, transparent); }
.sp-chat-avatar { width: 32px; height: 32px; border-radius: 12px; display: grid; place-items: center; flex: none; color: #fff2b0; background: linear-gradient(140deg,#6c55d9,#b085f5); box-shadow: inset 0 0 0 1px rgba(255,255,255,.22), 0 4px 10px rgba(72,45,150,.22); }
.sp-chat-heading { min-width: 0; display: flex; flex-direction: column; gap: 2px; flex: 1; }
.sp-chat-title { font-size: 13.5px; font-weight: 700; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sp-chat-sub { font-size: 10.5px; line-height: 1.2; color: var(--dsw-alias-label-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sp-chat-close { appearance: none; width: 28px; height: 28px; padding: 0; display: grid; place-items: center; flex: none; border: 0; border-radius: 9px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; }
.sp-chat-close:hover { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent); color: var(--dsw-alias-label-primary); }
.sp-chat-close:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.sp-chat-log { flex: 1; min-height: 0; overflow-y: auto; padding: 13px 12px 8px; display: flex; flex-direction: column; gap: 8px; scrollbar-width: thin; overscroll-behavior: contain; }
.sp-msg { display: flex; align-items: flex-end; gap: 6px; max-width: 100%; }
.sp-msg-user { flex-direction: row-reverse; align-self: flex-end; max-width: 88%; }
.sp-msg-pet { align-self: flex-start; max-width: 92%; }
.sp-msg-avatar { width: 22px; height: 22px; border-radius: 8px; display: grid; place-items: center; flex: none; color: #fff0a8; background: linear-gradient(140deg,#6550d0,#a47cec); margin-bottom: 1px; }
.sp-msg-bubble { padding: 7px 10px; border-radius: 14px 14px 14px 5px; font-size: 12.5px; line-height: 1.55; overflow-wrap: anywhere; white-space: pre-wrap; }
.sp-msg-pet .sp-msg-bubble { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, var(--dsw-alias-bg-overlay)); border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, var(--dsw-alias-border-l2)); box-shadow: 0 3px 10px rgba(10,7,35,.08); }
.sp-msg-user .sp-msg-bubble { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 84%, #211244); color: #fff; border-bottom-right-radius: 5px; border-bottom-left-radius: 14px; box-shadow: 0 3px 10px rgba(41,24,105,.18); }
.sp-msg-system { align-self: stretch; max-width: 100%; }
.sp-msg-system .sp-msg-bubble { width: 100%; border-radius: 12px; border: 1px dashed color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-bg-overlay) 78%, transparent); color: var(--dsw-alias-label-primary); font-size: 11.5px; line-height: 1.6; box-shadow: none; }
.sp-links { display: flex; flex-direction: column; gap: 4px; margin-top: 7px; padding-top: 6px; border-top: 1px solid var(--dsw-alias-border-l1); }
.sp-link { display: block; padding: 4px 7px; border-radius: 7px; color: var(--dsw-alias-brand-primary); text-decoration: none; font-weight: 600; line-height: 1.45; overflow-wrap: anywhere; }
.sp-link:hover { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); text-decoration: underline; }
.sp-link:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.sp-msg-typing .sp-msg-bubble { display: inline-flex; align-items: center; gap: 6px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; }
.sp-typing-dots { display: inline-flex; gap: 3px; flex: none; }
.sp-typing-dots i { width: 4px; height: 4px; border-radius: 50%; background: currentColor; animation: sp-chat-dot 1.1s ease-in-out infinite; }
.sp-typing-dots i:nth-child(2) { animation-delay: .14s; }
.sp-typing-dots i:nth-child(3) { animation-delay: .28s; }
.sp-chat-form { display: flex; align-items: center; gap: 6px; flex: none; padding: 8px 10px 7px; border-top: 1px solid var(--dsw-alias-border-l1); background: color-mix(in srgb, var(--dsw-alias-bg-overlay) 86%, transparent); }
.sp-chat-input { flex: 1; min-width: 0; height: 34px; padding: 0 11px; border-radius: 11px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12.5px; line-height: 1.3; outline: none; }
.sp-chat-input::placeholder { color: var(--dsw-alias-label-secondary); opacity: .8; }
.sp-chat-input:focus { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent); }
.sp-chat-send { appearance: none; height: 34px; padding: 0 11px; display: inline-flex; align-items: center; gap: 4px; border-radius: 11px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 72%, #28164e); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 88%, #28164e); color: #fff; font: inherit; font-size: 12px; font-weight: 700; white-space: nowrap; cursor: pointer; }
.sp-chat-send:disabled { opacity: .45; cursor: default; }
.sp-chat-send:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sp-chat-foot { flex: none; padding: 0 12px 9px; font-size: 10.5px; line-height: 1.35; color: var(--dsw-alias-label-secondary); }
.sp-chat-settings-btn { appearance: none; flex: none; padding: 6px 7px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l2); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 10.5px; line-height: 1; white-space: nowrap; cursor: pointer; }
.sp-chat-settings-btn:hover { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-brand-primary); }
.sp-chat-settings-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sp-chat-settings-btn:disabled { opacity: .45; cursor: default; }
.sp-chat-loading { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 9px; padding: 20px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; text-align: center; }
.sp-chat-setup { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; padding: 14px 14px 10px; scrollbar-width: thin; overscroll-behavior: contain; }
.sp-chat-setup-title { margin: 0; font-size: 15px; line-height: 1.3; font-weight: 700; letter-spacing: .01em; }
.sp-chat-setup-intro { margin: -3px 0 1px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.55; }
.sp-chat-field { display: flex; flex-direction: column; gap: 4px; }
.sp-chat-label { font-size: 11.5px; line-height: 1.3; font-weight: 700; color: var(--dsw-alias-label-primary); }
.sp-chat-field-input { width: 100%; min-width: 0; height: 34px; padding: 0 10px; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 1.3; outline: none; }
    .sp-chat-field-input::placeholder { color: var(--dsw-alias-label-secondary); opacity: .78; }
    .sp-chat-field-input:focus { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent); }
    .sp-chat-protocol { appearance: auto; cursor: pointer; padding-right: 6px; }
    .sp-chat-protocol option { background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); }
.sp-chat-key-row { display: flex; align-items: center; gap: 6px; }
.sp-chat-key-row .sp-chat-field-input { flex: 1; }
.sp-chat-key-toggle { appearance: none; flex: none; height: 34px; padding: 0 9px; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l2); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 11px; cursor: pointer; white-space: nowrap; }
.sp-chat-key-toggle:hover { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-brand-primary); }
.sp-chat-key-toggle:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sp-chat-hint { font-size: 10.5px; line-height: 1.45; color: var(--dsw-alias-label-secondary); }
.sp-chat-save { appearance: none; align-self: stretch; height: 36px; margin-top: 1px; padding: 0 14px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 72%, #28164e); border-radius: 11px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 88%, #28164e); color: #fff; font: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer; }
.sp-chat-save:disabled { opacity: .55; cursor: default; }
.sp-chat-save:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sp-chat-privacy { padding: 8px 10px; border-radius: 10px; border: 1px dashed var(--dsw-alias-border-l2); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 6%, transparent); font-size: 10.5px; line-height: 1.55; color: var(--dsw-alias-label-secondary); }
.sp-chat-error { flex: none; margin: 0 10px 8px; padding: 8px 10px; border-radius: 10px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 68%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, var(--dsw-alias-bg-overlay)); color: var(--dsw-alias-label-primary); font-size: 11.5px; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; }
.sp-chat-setup .sp-chat-error { margin: 0; }

/* Music library panel + local player: cover, metadata, timeline, transport and playlist. */
.sp-library { width: min(420px, calc(100vw - 24px)); height: min(780px, calc(100vh - 24px)); background: linear-gradient(165deg, color-mix(in srgb, var(--dsw-alias-bg-overlay) 91%, #684dc4 9%) 0%, color-mix(in srgb, var(--dsw-alias-bg-overlay) 95%, #34236f 5%) 100%); }
.sp-library-avatar { background: linear-gradient(140deg,#6c55d9,#d48be8); }
.sp-library-toolbar { display: flex; align-items: center; gap: 8px; flex: none; padding: 11px 13px 8px; }
.sp-library-import { appearance: none; display: inline-flex; align-items: center; gap: 7px; height: 34px; padding: 0 14px 0 10px; border-radius: 11px; border: 1px solid rgba(255,255,255,.18); background: linear-gradient(140deg,#6c55d9,#9b78ec); color: #fff; font: inherit; font-size: 12px; font-weight: 700; line-height: 1; cursor: pointer; box-shadow: 0 4px 12px rgba(72,45,150,.22); }
.sp-library-import:hover:not(:disabled) { filter: brightness(1.07); }
.sp-library-import:disabled { opacity: .5; cursor: default; }
.sp-library-count { margin-left: auto; padding-right: 3px; color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.sp-library-plus { width: 18px; height: 18px; display: inline-grid; place-items: center; border-radius: 7px; background: rgba(255,255,255,.18); font-size: 15px; font-weight: 500; line-height: 1; }
.sp-library-file { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; opacity: 0; }
.sp-library-progress { flex: none; margin: 0 13px 6px; font-size: 10.5px; line-height: 1.45; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
.sp-library-error, .sp-library-notice { flex: none; margin: 0 13px 7px; padding: 8px 10px; border-radius: 10px; font-size: 11px; line-height: 1.55; max-height: 108px; overflow-y: auto; overflow-wrap: anywhere; white-space: pre-wrap; }
.sp-library-error { border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 68%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, var(--dsw-alias-bg-overlay)); color: var(--dsw-alias-label-primary); }
.sp-library-notice { border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 35%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, var(--dsw-alias-bg-overlay)); color: var(--dsw-alias-label-primary); }
.sp-library-import:focus-visible, .sp-library-remove:focus-visible, .sp-library-pick:focus-visible, .sp-library-transport-btn:focus-visible, .sp-library-play:focus-visible, .sp-library-mode:focus-visible, .sp-library-seek:focus-visible, .sp-library-volume-slider:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sp-library-player { position: relative; flex: none; display: flex; flex-direction: column; align-items: center; padding: 14px 19px 11px; border-bottom: 1px solid var(--dsw-alias-border-l1); background: radial-gradient(ellipse at 50% 4%, rgba(165,130,255,.17) 0%, rgba(165,130,255,0) 69%); }
.sp-library-art { position: relative; flex: none; width: clamp(168px, 28vh, 214px); aspect-ratio: 1 / 1; display: grid; place-items: center; overflow: hidden; border-radius: 22px; border: 1px solid rgba(225,211,255,.45); background: linear-gradient(145deg,#3b2a85 0%,#7b5bd0 55%,#4e2c9c 100%); box-shadow: 0 18px 38px rgba(11,7,51,.34), 0 0 34px rgba(157,126,255,.22); transition: box-shadow .35s ease, transform .35s ease; }
.sp-library-player.is-playing .sp-library-art { box-shadow: 0 20px 42px rgba(11,7,51,.38), 0 0 48px rgba(190,145,255,.38), 0 0 0 5px rgba(235,215,255,.06); transform: translateY(-1px); }
.sp-library-art-fallback { display: grid; place-items: center; color: #ffe8a2; opacity: .92; filter: drop-shadow(0 8px 20px rgba(23,10,71,.38)); }
.sp-library-art-image { position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: cover; border-radius: inherit; user-select: none; -webkit-user-drag: none; }
.sp-library-art-loading { position: absolute; inset: 0; z-index: 2; display: grid; place-items: center; background: rgba(20,11,61,.32); }
.sp-library-art-loading::after { content: ""; width: 30px; height: 30px; border-radius: 50%; border: 3px solid rgba(255,247,223,.32); border-top-color: #fff1c0; animation: sp-spin .8s linear infinite; }
.sp-library-now-text { display: flex; flex-direction: column; align-items: center; gap: 2px; width: 100%; margin-top: 10px; text-align: center; }
.sp-library-now-heading { color: color-mix(in srgb, var(--dsw-alias-brand-primary) 62%, #ffe7a6); font-size: 9px; line-height: 1.3; font-weight: 800; letter-spacing: .18em; text-transform: uppercase; }
.sp-library-now-title { display: block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-primary); font-size: 19px; line-height: 1.35; font-weight: 800; letter-spacing: .018em; }
.sp-library-now-artist { display: block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.4; font-weight: 500; }
.sp-library-edit-open { appearance: none; display: inline-flex; align-items: center; justify-content: center; gap: 4px; height: 23px; margin-top: 3px; padding: 0 10px; border-radius: 999px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 42%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent); color: color-mix(in srgb, var(--dsw-alias-label-primary) 78%, var(--dsw-alias-brand-primary)); font: inherit; font-size: 10px; line-height: 1; font-weight: 700; cursor: pointer; }
.sp-library-edit-open:hover { border-color: rgba(245,220,156,.72); color: #fff0bf; background: rgba(122,91,211,.28); }
.sp-library-edit-open:focus-visible, .sp-library-editor button:focus-visible, .sp-library-editor input:focus-visible { outline: 2px solid #ffe6a1; outline-offset: 2px; }
.sp-library-edit-icon { font-size: 12px; line-height: 1; }
.sp-library-timeline { display: flex; flex-direction: column; gap: 5px; width: 100%; margin-top: 10px; }
.sp-library-seek, .sp-library-volume-slider { appearance: none; -webkit-appearance: none; height: 5px; margin: 0; padding: 0; border: 0; border-radius: 999px; outline: none; cursor: pointer; background: linear-gradient(90deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 82%, #d9b6ff) 0%, #d9c5ff var(--sp-player-progress,0%), color-mix(in srgb, var(--dsw-alias-border-l2) 78%, transparent) var(--sp-player-progress,0%), color-mix(in srgb, var(--dsw-alias-border-l2) 78%, transparent) 100%); }
.sp-library-seek { width: 100%; height: 20px; margin: -7px 0; background-size: 100% 5px; background-repeat: no-repeat; background-position: center; touch-action: none; }
.sp-library-seek-wrap { position: relative; width: 100%; height: 20px; margin: -7px 0; }
.sp-library-seek-wrap .sp-library-seek { position: absolute; inset: 0; width: 100%; height: 20px; margin: 0; pointer-events: none; }
.sp-library-seek-hit, .sp-library-volume-hit { position: absolute; inset: 0; z-index: 1; cursor: pointer; touch-action: none; }
.sp-library-seek:disabled + .sp-library-seek-hit { cursor: default; }
.sp-library-seek-hit:active, .sp-library-volume-hit:active { cursor: grabbing; }
.sp-library-seek:disabled { opacity: .5; cursor: default; }
.sp-library-seek::-webkit-slider-thumb, .sp-library-volume-slider::-webkit-slider-thumb { appearance: none; -webkit-appearance: none; width: 13px; height: 13px; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 78%, #5940a4); background: #fff8df; box-shadow: 0 1px 5px rgba(17,9,55,.36); cursor: pointer; }
.sp-library-seek:disabled::-webkit-slider-thumb { opacity: .65; cursor: default; }
.sp-library-time { display: flex; align-items: center; justify-content: space-between; color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.35; font-weight: 500; font-variant-numeric: tabular-nums; letter-spacing: .035em; }
.sp-library-transport { display: flex; align-items: center; justify-content: center; gap: 20px; margin-top: 6px; }
.sp-library-transport-btn, .sp-library-play { appearance: none; padding: 0; display: grid; place-items: center; flex: none; border-radius: 50%; font: inherit; cursor: pointer; transition: filter .16s ease, transform .16s ease, background .16s ease; }
.sp-library-transport-btn { width: 37px; height: 37px; border: 1px solid var(--dsw-alias-border-l2); background: color-mix(in srgb, var(--dsw-alias-bg-overlay) 72%, transparent); color: var(--dsw-alias-label-primary); }
.sp-library-transport-btn:hover { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, var(--dsw-alias-bg-overlay)); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 42%, var(--dsw-alias-border-l2)); }
.sp-library-play { width: 52px; height: 52px; border: 1px solid rgba(255,246,213,.58); background: linear-gradient(145deg,#fff0ba 0%,#ffd17d 100%); color: #37206d; box-shadow: 0 8px 21px rgba(228,165,58,.31), inset 0 1px 0 rgba(255,255,255,.6); }
.sp-library-play:hover { filter: brightness(1.055); transform: translateY(-1px); }
.sp-library-transport-btn:active, .sp-library-play:active { transform: translateY(1px) scale(.97); }
.sp-library-player-spinner { width: 21px; height: 21px; border-radius: 50%; border: 2.5px solid rgba(55,32,109,.22); border-top-color: #37206d; animation: sp-spin .78s linear infinite; }
.sp-library-modes { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-top: 9px; }
.sp-library-mode { appearance: none; display: inline-flex; align-items: center; justify-content: center; gap: 4px; height: 28px; padding: 0 9px; border-radius: 999px; border: 1px solid var(--dsw-alias-border-l1); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 10.5px; font-weight: 600; line-height: 1; white-space: nowrap; cursor: pointer; }
.sp-library-mode:hover { color: var(--dsw-alias-label-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 46%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, transparent); }
.sp-library-mode.is-active { color: #35206c; border-color: rgba(255,243,193,.8); background: linear-gradient(135deg,#fff1bd 0%,#d2c0ff 100%); box-shadow: 0 3px 11px rgba(167,128,255,.22), inset 0 1px 0 rgba(255,255,255,.56); font-weight: 800; }
.sp-library-volume { display: flex; align-items: center; gap: 8px; width: min(244px, 100%); margin-top: 7px; color: var(--dsw-alias-label-secondary); }
.sp-library-volume-slider { flex: 1; min-width: 0; height: 20px; margin: -8px 0; background-size: 100% 4px; background-repeat: no-repeat; background-position: center; touch-action: none; }
.sp-library-volume-wrap { position: relative; flex: 1; min-width: 0; height: 20px; margin: -8px 0; }
.sp-library-volume-wrap .sp-library-volume-slider { position: absolute; inset: 0; width: 100%; height: 20px; margin: 0; pointer-events: none; }
.sp-library-volume-value { flex: none; width: 32px; text-align: right; color: var(--dsw-alias-label-secondary); font-size: 9.5px; line-height: 1.2; font-variant-numeric: tabular-nums; }
.sp-library-player-error { width: 100%; margin-top: 7px; padding: 6px 9px; border-radius: 9px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 60%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent); color: var(--dsw-alias-label-primary); font-size: 10.5px; line-height: 1.45; text-align: center; }
.sp-library-body { flex: 1; min-height: 0; overflow-y: auto; padding: 8px 11px 8px; scrollbar-width: thin; overscroll-behavior: contain; }
.sp-library-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 5px; }
.sp-library-row { display: flex; align-items: center; gap: 5px; padding: 5px 7px 5px 6px; border-radius: 13px; border: 1px solid var(--dsw-alias-border-l1); background: color-mix(in srgb, var(--dsw-alias-bg-overlay) 72%, transparent); transition: border-color .16s ease, background .16s ease; }
.sp-library-row:hover { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, var(--dsw-alias-bg-overlay)); }
.sp-library-row.is-current { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 48%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, var(--dsw-alias-bg-overlay)); box-shadow: inset 3px 0 0 color-mix(in srgb, var(--dsw-alias-brand-primary) 72%, #ffd987); }
.sp-library-pick { appearance: none; flex: 1; min-width: 0; display: flex; align-items: center; gap: 9px; padding: 1px 0; border: 0; border-radius: 9px; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.sp-library-thumb { position: relative; flex: none; width: 38px; height: 38px; display: grid; place-items: center; overflow: hidden; border-radius: 10px; background: linear-gradient(140deg,#6550d0,#a47cec); color: #fff0a8; box-shadow: inset 0 0 0 1px rgba(255,255,255,.16); }
.sp-library-thumb-fallback { display: grid; place-items: center; }
.sp-library-thumb-image { position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: cover; border-radius: inherit; user-select: none; -webkit-user-drag: none; }
.sp-library-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.sp-library-name { font-size: 12.5px; line-height: 1.35; font-weight: 650; color: var(--dsw-alias-label-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sp-library-small { font-size: 10.5px; line-height: 1.3; color: var(--dsw-alias-label-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sp-library-row.is-current .sp-library-name { font-weight: 800; }
.sp-library-now-bars { display: flex; align-items: flex-end; justify-content: center; gap: 2px; width: 15px; height: 16px; flex: none; }
.sp-library-now-bars span { display: block; width: 3px; height: 6px; border-radius: 2px; background: var(--dsw-alias-brand-primary); transform-origin: 50% 100%; }
.sp-library-row.is-playing .sp-library-now-bars span { animation: sp-library-eq .72s ease-in-out infinite alternate; }
.sp-library-row.is-playing .sp-library-now-bars span:nth-child(2) { animation-delay: -.34s; }
.sp-library-row.is-playing .sp-library-now-bars span:nth-child(3) { animation-delay: -.54s; }
@keyframes sp-library-eq { from { height: 4px; opacity: .68; } to { height: 15px; opacity: 1; } }
.sp-library-remove { appearance: none; flex: none; height: 27px; padding: 0 8px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l2); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 10.5px; line-height: 1; cursor: pointer; }
.sp-library-remove:hover:not(:disabled) { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 60%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent); }
.sp-library-remove:disabled { opacity: .45; cursor: default; }
.sp-library-empty { min-height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 20px 16px; text-align: center; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.55; }
.sp-library-empty strong { color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 700; }
.sp-library-empty-icon { width: 58px; height: 58px; margin-bottom: 4px; display: grid; place-items: center; border-radius: 20px; color: #fff2b0; background: linear-gradient(140deg,#6c55d9,#b085f5); box-shadow: inset 0 0 0 1px rgba(255,255,255,.22), 0 7px 16px rgba(72,45,150,.24); }
.sp-library-loading { flex-direction: row; gap: 8px; }
.sp-library-spinner { width: 15px; height: 15px; flex: none; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 28%, transparent); border-top-color: var(--dsw-alias-brand-primary); animation: sp-spin .8s linear infinite; }
.sp-library-foot { flex: none; display: flex; flex-direction: column; gap: 3px; padding: 8px 13px 10px; border-top: 1px solid var(--dsw-alias-border-l1); background: color-mix(in srgb, var(--dsw-alias-bg-overlay) 86%, transparent); color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.45; overflow-wrap: anywhere; }
.sp-library-path { opacity: .84; }
.sp-library-editor-backdrop { position: absolute; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 18px; border-radius: inherit; background: rgba(10,6,34,.78); backdrop-filter: blur(5px); animation: sp-library-editor-in .16s ease-out both; }
.sp-library-editor { width: 100%; max-width: 366px; display: flex; flex-direction: column; gap: 12px; padding: 17px; border-radius: 21px; border: 1px solid rgba(213,200,255,.48); background: radial-gradient(ellipse at 15% 0%,rgba(151,117,238,.22),transparent 59%),linear-gradient(155deg,#21194e,#141036); color: var(--dsw-alias-label-primary); box-shadow: 0 24px 62px rgba(3,2,20,.68), inset 0 1px 0 rgba(255,255,255,.1); }
.sp-library-editor-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.sp-library-editor-heading { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.sp-library-editor-heading strong { font-size: 15px; line-height: 1.25; font-weight: 850; color: #fff8e1; letter-spacing: .025em; }
.sp-library-editor-heading span { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #c9c0eb; font-size: 10px; line-height: 1.35; }
.sp-library-editor-close { appearance: none; flex: none; width: 27px; height: 27px; display: grid; place-items: center; padding: 0; border-radius: 9px; border: 1px solid rgba(205,197,255,.25); background: rgba(21,15,58,.58); color: #e9e2ff; cursor: pointer; }
.sp-library-editor-close:hover:not(:disabled) { background: rgba(97,72,180,.55); }
.sp-library-editor-close:disabled { opacity: .48; cursor: default; }
.sp-library-editor-content { display: flex; align-items: center; gap: 14px; }
.sp-library-editor-cover { flex: none; width: 104px; display: flex; flex-direction: column; align-items: center; gap: 7px; }
.sp-library-editor-cover-frame { position: relative; width: 104px; height: 104px; display: grid; place-items: center; overflow: hidden; border-radius: 17px; border: 1px solid rgba(232,214,255,.45); background: linear-gradient(145deg,#4d369c,#9875df); box-shadow: 0 10px 24px rgba(5,3,29,.4); }
.sp-library-editor-cover-image { position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: cover; }
.sp-library-editor-cover-fallback { display: grid; place-items: center; color: #ffedb0; opacity: .9; }
.sp-library-editor-upload { appearance: none; min-height: 27px; padding: 0 9px; border-radius: 8px; border: 1px solid rgba(244,217,151,.44); background: rgba(92,66,165,.55); color: #ffecb9; font: inherit; font-size: 10px; line-height: 1.2; font-weight: 750; cursor: pointer; }
.sp-library-editor-upload:hover:not(:disabled) { background: rgba(113,79,196,.72); }
.sp-library-editor button:disabled { opacity: .5; cursor: wait; }
.sp-library-editor-fields { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 10px; }
.sp-library-editor-field { display: flex; flex-direction: column; gap: 5px; color: #d4ccf1; font-size: 10.5px; line-height: 1.3; font-weight: 700; letter-spacing: .035em; }
.sp-library-editor-field input { width: 100%; height: 35px; padding: 0 10px; border-radius: 10px; border: 1px solid rgba(203,193,255,.34); background: rgba(13,10,43,.72); color: #fff9ed; font: inherit; font-size: 12.5px; font-weight: 600; outline: none; }
.sp-library-editor-field input::placeholder { color: #9f96c8; opacity: 1; }
.sp-library-editor-field input:hover:not(:disabled) { border-color: rgba(226,213,255,.62); }
.sp-library-editor-field input:focus { border-color: rgba(255,224,151,.78); background: rgba(18,13,52,.88); }
.sp-library-editor-hint { margin: 0; padding: 7px 9px; border-radius: 9px; background: rgba(11,8,37,.42); color: #bfb6df; font-size: 9.5px; line-height: 1.45; }
.sp-library-editor-status { color: #ffe7ac; font-size: 10px; line-height: 1.35; overflow-wrap: anywhere; }
.sp-library-editor-error { padding: 7px 9px; border-radius: 9px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 58%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); color: #ffe7df; font-size: 10.5px; line-height: 1.45; }
.sp-library-editor-actions { display: flex; justify-content: flex-end; gap: 8px; }
.sp-library-editor-cancel, .sp-library-editor-save { appearance: none; height: 34px; padding: 0 17px; border-radius: 10px; font: inherit; font-size: 11.5px; line-height: 1; font-weight: 800; cursor: pointer; }
.sp-library-editor-cancel { border: 1px solid rgba(204,195,241,.28); background: rgba(21,15,57,.58); color: #d9d0f6; }
.sp-library-editor-cancel:hover:not(:disabled) { background: rgba(69,52,137,.58); color: #fff; }
.sp-library-editor-save { border: 1px solid rgba(255,235,174,.45); background: linear-gradient(140deg,#bd8bff,#e1b2ff); color: #24124f; box-shadow: 0 7px 19px rgba(79,42,150,.36); }
.sp-library-editor-save:hover:not(:disabled) { filter: brightness(1.08); }
@keyframes sp-library-editor-in { from { opacity: 0; transform: translateY(5px) scale(.985); } to { opacity: 1; transform: translateY(0) scale(1); } }
@media (max-width: 380px) { .sp-library-mode { padding: 0 7px; font-size: 10px; } .sp-library-transport { gap: 15px; } }
@media (prefers-reduced-motion: reduce) { .sp-library-now-bars span, .sp-library-player-spinner, .sp-library-art-loading::after, .sp-library-spinner { animation: none !important; } }

/* 4K rhythm game: song picker. */
.sp-rhythm-scrim { position: fixed; inset: 0; z-index: 43; pointer-events: auto; background: rgba(5,3,22,.56); backdrop-filter: blur(2.5px); }
.sp-rhythm-select { position: fixed; z-index: 45; left: 50%; top: 50%; transform: translate(-50%,-50%); width: min(1040px,calc(100vw - 28px)); height: min(620px,calc(100vh - 32px)); display: flex; flex-direction: column; overflow: hidden; border-radius: 24px; border: 1px solid rgba(196,184,255,.38); background: #080617 url("${RHYTHM_WALLPAPER_URL}") left center / cover no-repeat; color: var(--dsw-alias-label-primary); box-shadow: 0 24px 70px rgba(4,3,25,.62),0 2px 12px rgba(6,6,26,.24); animation: sp-rhythm-select-in .22s cubic-bezier(.2,.9,.3,1.05) both; pointer-events: auto; font-family: inherit; }
.sp-rhythm-select::before { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(90deg,rgba(7,5,24,.96) 0%,rgba(8,6,26,.92) 29%,rgba(8,6,26,.72) 43%,rgba(8,6,26,.16) 55%,rgba(8,6,26,0) 67%),linear-gradient(180deg,rgba(8,6,24,.38) 0%,rgba(8,6,24,0) 24%,rgba(8,6,24,0) 72%,rgba(8,6,24,.28) 100%); }
.sp-rhythm-select > * { position: relative; z-index: 1; }
.sp-rhythm-select-head { display: flex; align-items: center; gap: 12px; flex: none; padding: 14px 14px 8px 18px; border-bottom: 0; background: transparent; }
.sp-rhythm-select-badge { width: 44px; height: 44px; border-radius: 15px; display: grid; place-items: center; flex: none; color: #fff2b0; background: linear-gradient(140deg,#6c55d9,#b085f5); box-shadow: inset 0 0 0 1px rgba(255,255,255,.22),0 6px 15px rgba(72,45,150,.28); }
.sp-rhythm-select-title { min-width: 0; flex: 1; }
.sp-rhythm-select-title h2 { margin: 0; font-size: 17px; line-height: 1.25; font-weight: 800; letter-spacing: .01em; color: var(--dsw-alias-label-primary); }
.sp-rhythm-select-title p { margin: 3px 0 0; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.4; }
.sp-rhythm-close { appearance: none; width: 32px; height: 32px; padding: 0; display: grid; place-items: center; flex: none; margin-left: auto; border: 1px solid rgba(222,228,255,.24); border-radius: 10px; background: rgba(10,8,32,.5); color: #f4efff; cursor: pointer; }
.sp-rhythm-close:hover { background: color-mix(in srgb,var(--dsw-alias-brand-primary) 13%,transparent); color: var(--dsw-alias-label-primary); }
.sp-rhythm-close:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sp-rhythm-select-body { flex: 1; min-height: 0; display: flex; overflow: hidden; }
.sp-rhythm-song-pane { flex: 0 0 300px; width: 300px; min-width: 0; overflow-y: auto; padding: 10px 10px 14px 14px; background: rgba(8,6,25,.9); scrollbar-width: thin; overscroll-behavior: contain; }
.sp-rhythm-songs { display: flex; flex-direction: column; gap: 8px; }
.sp-rhythm-song { appearance: none; width: 100%; display: flex; align-items: center; gap: 10px; padding: 10px 11px; border-radius: 15px; border: 1px solid var(--dsw-alias-border-l1); background: color-mix(in srgb,var(--dsw-alias-bg-overlay) 72%,transparent); color: var(--dsw-alias-label-primary); font: inherit; text-align: left; cursor: pointer; transition: border-color .15s ease,background .15s ease,transform .15s ease; }
.sp-rhythm-song:hover { border-color: color-mix(in srgb,var(--dsw-alias-brand-primary) 46%,var(--dsw-alias-border-l2)); background: color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,var(--dsw-alias-bg-overlay)); transform: translateY(-1px); }
.sp-rhythm-song.is-selected { border-color: color-mix(in srgb,var(--dsw-alias-brand-primary) 78%,#b9a4ff); background: color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,var(--dsw-alias-bg-overlay)); box-shadow: inset 0 0 0 1px color-mix(in srgb,var(--dsw-alias-brand-primary) 30%,transparent),0 5px 18px rgba(37,26,95,.18); }
.sp-rhythm-song:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sp-rhythm-song.is-no-chart { opacity: .78; }
.sp-rhythm-song-icon { width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; flex: none; color: #fff0a8; background: linear-gradient(140deg,#5d50c9,#9b7de9); box-shadow: inset 0 0 0 1px rgba(255,255,255,.16); }
.sp-rhythm-song.is-no-chart .sp-rhythm-song-icon { filter: saturate(.25); opacity: .66; }
.sp-rhythm-song-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.sp-rhythm-song-name { font-size: 13.5px; line-height: 1.35; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sp-rhythm-song-tags { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; }
.sp-rhythm-tag { display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 999px; background: color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent); color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.35; white-space: nowrap; }
.sp-rhythm-tag-chart { color: #e4dcff; background: rgba(112,88,222,.34); font-weight: 700; }
.sp-rhythm-tag-none { color: #c7c3df; background: rgba(140,136,180,.14); font-weight: 700; }
.sp-rhythm-best { font-size: 10.5px; line-height: 1.3; font-weight: 700; color: #ffdda0; }
.sp-rhythm-song-level { width: 36px; height: 36px; flex: none; display: grid; place-items: center; border-radius: 12px; font-size: 15px; font-weight: 800; color: #fff7d6; background: rgba(76,57,164,.55); border: 1px solid rgba(180,175,255,.25); }
.sp-rhythm-side { flex: 0 0 250px; width: 250px; display: flex; flex-direction: column; gap: 12px; padding: 14px 15px 14px; border-left: 1px solid rgba(190,200,255,.17); background: linear-gradient(180deg,rgba(13,10,37,.92),rgba(12,9,40,.82)); overflow-y: auto; scrollbar-width: thin; overscroll-behavior: contain; }
.sp-rhythm-eyebrow { font-size: 9.5px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: #bcb4ef; }
.sp-rhythm-selected { display: flex; flex-direction: column; gap: 4px; min-height: 72px; }
.sp-rhythm-selected-name { font-size: 15px; line-height: 1.35; font-weight: 800; color: var(--dsw-alias-label-primary); overflow-wrap: anywhere; }
.sp-rhythm-selected-meta { font-size: 11px; line-height: 1.4; color: var(--dsw-alias-label-secondary); }
.sp-rhythm-selected-best { font-size: 12px; line-height: 1.4; font-weight: 800; color: #ffe0a0; font-variant-numeric: tabular-nums; }
.sp-rhythm-settings-toggle { appearance: none; align-self: flex-end; width: 30px; height: 30px; padding: 0; display: grid; place-items: center; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l2); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 16px; line-height: 1; cursor: pointer; }
.sp-rhythm-settings-toggle:hover,.sp-rhythm-settings-toggle[aria-expanded="true"] { color: #f3efff; border-color: rgba(155,219,255,.56); background: rgba(112,88,222,.24); }
.sp-rhythm-settings-toggle:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sp-rhythm-settings-panel { display: flex; flex-direction: column; gap: 12px; }
.sp-rhythm-speed { display: flex; flex-direction: column; gap: 6px; padding: 10px 11px; border-radius: 13px; border: 1px solid var(--dsw-alias-border-l2); background: color-mix(in srgb,var(--dsw-alias-bg-overlay) 72%,transparent); }
.sp-rhythm-speed-row { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; }
.sp-rhythm-speed-row strong { color: #ffe8a6; font-size: 18px; line-height: 1.1; font-weight: 800; font-variant-numeric: tabular-nums; }
.sp-rhythm-offset .sp-rhythm-speed-row strong { color: #a9e8ff; }
.sp-rhythm-range { width: 100%; height: 20px; margin: 0; accent-color: var(--dsw-alias-brand-primary); cursor: pointer; }
.sp-rhythm-fall { color: var(--dsw-alias-label-secondary); font-size: 10.5px; line-height: 1.35; }
.sp-rhythm-offset-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.45; }
.sp-rhythm-offset-reset { appearance: none; flex: none; padding: 2px 6px; border-radius: 7px; border: 1px solid var(--dsw-alias-border-l2); background: transparent; color: #dcd8ff; font: inherit; font-size: 10px; line-height: 1.25; cursor: pointer; }
.sp-rhythm-offset-reset:hover { color: #fff; border-color: var(--dsw-alias-brand-primary); background: rgba(104,82,220,.28); }
.sp-rhythm-offset-reset:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sp-rhythm-error { padding: 7px 9px; border-radius: 9px; border: 1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 68%,var(--dsw-alias-border-l2)); background: color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,var(--dsw-alias-bg-overlay)); color: var(--dsw-alias-label-primary); font-size: 10.5px; line-height: 1.45; }
.sp-rhythm-start { appearance: none; margin-top: auto; min-height: 40px; display: inline-flex; align-items: center; justify-content: center; gap: 7px; padding: 0 16px; border-radius: 12px; border: 1px solid rgba(255,255,255,.22); background: linear-gradient(140deg,#6c55d9,#a37df0); color: #fff; font: inherit; font-size: 13px; font-weight: 800; cursor: pointer; box-shadow: 0 7px 18px rgba(50,30,140,.3); }
.sp-rhythm-start:hover:not(:disabled) { filter: brightness(1.08); }
.sp-rhythm-start:disabled { opacity: .48; cursor: default; }
.sp-rhythm-start:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 3px; }
.sp-rhythm-back { appearance: none; align-self: center; padding: 4px 8px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 11px; cursor: pointer; }
.sp-rhythm-back:hover { color: var(--dsw-alias-label-primary); background: color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent); }
.sp-rhythm-back:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sp-rhythm-empty { min-height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 20px 18px; text-align: center; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.6; }
.sp-rhythm-empty strong { color: var(--dsw-alias-label-primary); font-size: 14px; font-weight: 800; }
.sp-rhythm-empty-icon { width: 58px; height: 58px; border-radius: 20px; display: grid; place-items: center; color: #fff2b0; background: linear-gradient(140deg,#6c55d9,#b085f5); box-shadow: inset 0 0 0 1px rgba(255,255,255,.22),0 7px 16px rgba(72,45,150,.24); }
@media (max-width: 720px) {
  .sp-rhythm-select-body { flex-direction: column; overflow-y: auto; }
  .sp-rhythm-song-pane { flex: none; overflow: visible; padding: 12px 12px 8px; }
  .sp-rhythm-side { width: auto; flex: none; border-left: 0; border-top: 1px solid var(--dsw-alias-border-l1); overflow: visible; }
}

/* 4K rhythm game: the centered track and HUD. */
.sp-rhythm-play { position: fixed; inset: 0; z-index: 44; pointer-events: none; font-family: inherit; }
.sp-rhythm-play.is-paused .sp-rhythm-hud,
.sp-rhythm-play.is-paused .sp-rhythm-judgement { visibility: hidden; }
.sp-rhythm-scrim-game { position: absolute; inset: 0; z-index: 0; pointer-events: none; background: radial-gradient(ellipse at 50% 46%, #24184b 0%, #120c30 46%, #060411 100%); }
.sp-rhythm-field { position: absolute; left: 50%; top: 50%; transform: translate3d(-50%,-50%,0); z-index: 1; pointer-events: none; user-select: none; -webkit-user-select: none; }
.sp-rhythm-track { position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: contain; pointer-events: none; user-select: none; -webkit-user-drag: none; }
.sp-rhythm-hit-zone { position: absolute; z-index: 1; left: 17.8%; top: 72.05%; width: 64.8%; height: 6.2%; pointer-events: none; border-radius: 16px; border-top: 1px solid rgba(255,255,255,.42); border-bottom: 1px solid rgba(194,226,255,.32); background: linear-gradient(180deg,rgba(144,220,255,.18) 0%,rgba(230,177,255,.19) 48%,rgba(150,214,255,.06) 100%); box-shadow: 0 0 24px rgba(155,203,255,.26),inset 0 0 18px rgba(201,184,255,.14); }
.sp-rhythm-notes { position: absolute; inset: 0; overflow: hidden; z-index: 2; pointer-events: none; }
.sp-rhythm-note { position: absolute; top: 71.824%; left: 0%; width: 15%; max-width: none; height: auto; display: block; pointer-events: none; user-select: none; -webkit-user-drag: none; backface-visibility: hidden; will-change: transform; transform: translate3d(-50%,-50%,0); }
.sp-rhythm-fx { position: absolute; inset: 0; z-index: 4; overflow: hidden; pointer-events: none; }
.sp-rhythm-hitfx { position: absolute; width: 0; height: 0; z-index: 1; pointer-events: none; }
.sp-rhythm-hitfx[data-kind="critical"] { --fx-main: #ffe788; --fx-alt: #fffbd8; }
 .sp-rhythm-hitfx[data-kind="perfect"] { --fx-main: #ff8a1f; --fx-alt: #ffd2a0; }
 .sp-rhythm-hitfx[data-kind="far"] { --fx-main: #2f9cff; --fx-alt: #9edcff; }
.sp-rhythm-hitfx-ring { position: absolute; left: 0; top: 0; width: 104px; height: 104px; margin: -52px 0 0 -52px; border-radius: 50%; border: 3px solid var(--fx-main); opacity: 0; box-shadow: 0 0 18px var(--fx-main),inset 0 0 14px var(--fx-alt); animation: sp-rhythm-fx-ring .48s cubic-bezier(.15,.7,.25,1) both; }
.sp-rhythm-hitfx[data-kind="perfect"] .sp-rhythm-hitfx-ring { width: 82px; height: 82px; margin: -41px 0 0 -41px; border-width: 2px; box-shadow: 0 0 13px var(--fx-main),inset 0 0 10px var(--fx-alt); animation-duration: .42s; }
.sp-rhythm-hitfx[data-kind="far"] .sp-rhythm-hitfx-ring { width: 58px; height: 58px; margin: -29px 0 0 -29px; border-width: 1.5px; border-style: dashed; box-shadow: none; opacity: 0; animation-duration: .32s; }
.sp-rhythm-hitfx-core { position: absolute; left: -18px; top: -18px; width: 36px; height: 36px; background: radial-gradient(circle,#fff 0%,var(--fx-alt) 35%,var(--fx-main) 62%,transparent 72%); clip-path: polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%); opacity: 0; animation: sp-rhythm-fx-core .5s ease-out both; }
.sp-rhythm-hitfx[data-kind="perfect"] .sp-rhythm-hitfx-core { left: -12px; top: -12px; width: 24px; height: 24px; animation-duration: .42s; }
.sp-rhythm-hitfx-stars { position: absolute; left: -5px; top: -5px; width: 10px; height: 10px; border-radius: 50%; background: var(--fx-main); opacity: 0; animation: sp-rhythm-fx-stars .6s cubic-bezier(.18,.75,.25,1) both; }
.sp-rhythm-hitfx[data-kind="critical"] .sp-rhythm-hitfx-stars { box-shadow: 0 -46px 0 1px var(--fx-main),33px -33px 0 1px var(--fx-alt),46px 0 0 1px var(--fx-main),33px 33px 0 1px var(--fx-alt),0 46px 0 1px var(--fx-main),-33px 33px 0 1px var(--fx-alt),-46px 0 0 1px var(--fx-main),-33px -33px 0 1px var(--fx-alt); }
.sp-rhythm-hitfx[data-kind="perfect"] .sp-rhythm-hitfx-stars { left: -4px; top: -4px; width: 8px; height: 8px; box-shadow: 0 -28px 0 0 var(--fx-main),27px -9px 0 0 var(--fx-alt),17px 23px 0 0 var(--fx-main),-17px 23px 0 0 var(--fx-alt),-27px -9px 0 0 var(--fx-main); animation-duration: .5s; }
.sp-rhythm-hitfx[data-kind="far"] .sp-rhythm-hitfx-stars { left: -2.5px; top: -2.5px; width: 5px; height: 5px; box-shadow: -17px 0 0 0 var(--fx-main),17px 0 0 0 var(--fx-alt); animation-duration: .34s; }
.sp-rhythm-judgement { position: absolute; z-index: 4; left: 50%; top: 46%; transform: translate(-50%,-50%); padding: 4px 12px; border-radius: 999px; font-size: clamp(18px,2.2vw,27px); line-height: 1.15; font-weight: 900; font-style: italic; letter-spacing: .055em; white-space: nowrap; opacity: 0; pointer-events: none; text-shadow: 0 0 14px currentColor,0 2px 0 rgba(10,7,35,.55); }
.sp-rhythm-judgement.is-show { animation: sp-rhythm-judge .42s cubic-bezier(.2,.8,.2,1) both; }
.sp-rhythm-judgement[data-kind="critical"] { color: #fff3a1; }
 .sp-rhythm-judgement[data-kind="perfect"] { color: #ff9a2e; }
 .sp-rhythm-judgement[data-kind="far"] { color: #4fb5ff; }
 .sp-rhythm-judgement[data-kind="lost"] { color: #ff4d5f; }
.sp-rhythm-keys { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
.sp-rhythm-key { position: absolute; top: 76.2%; width: max(36px,13.2%); height: 34px; display: grid; place-items: center; transform: translateX(-50%); border-radius: 12px; border: 1px solid rgba(202,220,255,.48); background: rgba(27,23,89,.62); color: #eef5ff; font-size: 16px; font-weight: 800; line-height: 1; box-shadow: 0 3px 10px rgba(6,5,35,.3),inset 0 0 12px rgba(174,193,255,.1); transition: transform .06s ease,background .06s ease,box-shadow .06s ease; }
.sp-rhythm-key.is-active { transform: translateX(-50%) translateY(2px) scale(.94); background: linear-gradient(140deg,#9be8ff,#c2a2ff); color: #1d155f; box-shadow: 0 0 18px rgba(154,215,255,.85); }
.sp-rhythm-hud { position: absolute; left: 50%; transform: translateX(-50%); z-index: 5; display: flex; align-items: center; gap: 10px; pointer-events: none; white-space: nowrap; }
.sp-rhythm-hud-box { display: flex; flex-direction: column; align-items: center; gap: 1px; min-width: 102px; padding: 6px 14px 7px; border-radius: 14px; border: 1px solid rgba(170,190,255,.28); background: rgba(16,14,48,.86); box-shadow: 0 6px 20px rgba(4,3,24,.28),inset 0 1px 0 rgba(255,255,255,.09); }
.sp-rhythm-hud-label { color: #bcbcf0; font-size: 9px; font-weight: 700; letter-spacing: .16em; line-height: 1.1; }
.sp-rhythm-hud-box strong { color: #fff8d8; font-size: 22px; line-height: 1.12; font-weight: 800; font-variant-numeric: tabular-nums; text-shadow: 0 0 14px rgba(170,152,255,.5); }
.sp-rhythm-pause-tip { padding: 5px 9px; border-radius: 999px; background: rgba(16,14,48,.55); color: #cdd2f5; font-size: 10px; line-height: 1.2; }
.sp-rhythm-fps { min-width: 55px; padding: 5px 7px; border-radius: 999px; background: rgba(16,14,48,.55); color: #9fe8d1; font-size: 10px; font-weight: 700; line-height: 1.2; text-align: center; font-variant-numeric: tabular-nums; }
.sp-root.sp-rhythm-on .sp-menu-btn { opacity: 0 !important; pointer-events: none !important; }
/* While playing, freeze the decorative pet/drum animations so the GPU budget
   stays on the falling notes. The DJ pose and all other UI remain visible. */
.sp-root.sp-rhythm-on .sp-sway,
.sp-root.sp-rhythm-on .sp-bob,
.sp-root.sp-rhythm-on .sp-breath,
.sp-root.sp-rhythm-on .sp-ear,
.sp-root.sp-rhythm-on .sp-activity-icon svg,
.sp-root.sp-rhythm-on .sp-clone { animation: none !important; filter: none !important; }
.sp-root.sp-rhythm-on .sp-spark,
.sp-root.sp-rhythm-on .sp-steam { display: none !important; }
.sp-root.sp-rhythm-on .sp-rig { transition: none; }

/* 4K rhythm game: pause and results. */
.sp-rhythm-overlay { position: absolute; inset: 0; z-index: 8; display: flex; align-items: center; justify-content: center; padding: 16px; pointer-events: auto; background: rgba(6,4,24,.60); backdrop-filter: blur(5px); }
.sp-rhythm-pause-card { width: min(560px,calc(100vw - 32px)); display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 22px 22px 20px; border-radius: 24px; border: 1px solid rgba(190,190,255,.28); background: linear-gradient(160deg,rgba(56,38,128,.92),rgba(23,19,62,.95)); box-shadow: 0 24px 70px rgba(2,2,15,.55),inset 0 1px 0 rgba(255,255,255,.12); color: #f3f0ff; text-align: center; animation: sp-chat-in .2s cubic-bezier(.2,.9,.3,1.05) both; }
.sp-rhythm-pause-title { margin: 0; color: #fff8dc; font-size: 24px; line-height: 1.25; font-weight: 800; letter-spacing: .01em; text-shadow: 0 0 20px rgba(183,155,255,.48); }
.sp-rhythm-pause-sub { margin: 0 0 6px; color: #c8c0ec; font-size: 12px; line-height: 1.5; }
.sp-rhythm-actions { display: flex; align-items: flex-start; justify-content: center; flex-wrap: wrap; gap: 12px; }
.sp-rhythm-action { appearance: none; width: 142px; max-width: 29vw; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 0; border: 0; border-radius: 14px; background: transparent; color: #e6e1ff; font: inherit; font-size: 12.5px; font-weight: 700; line-height: 1.2; cursor: pointer; }
.sp-rhythm-action img { display: block; width: 100%; height: auto; border-radius: 13px; pointer-events: none; user-select: none; -webkit-user-drag: none; filter: drop-shadow(0 6px 13px rgba(0,0,0,.3)); transition: transform .16s ease,filter .16s ease; }
.sp-rhythm-action:hover img { transform: translateY(-3px) scale(1.035); filter: drop-shadow(0 0 16px rgba(128,208,255,.55)) drop-shadow(0 8px 16px rgba(0,0,0,.3)); }
.sp-rhythm-action:active img { transform: translateY(0) scale(.98); }
.sp-rhythm-action:focus-visible { outline: 2px solid #9bdbff; outline-offset: 4px; }
.sp-rhythm-action span { text-shadow: 0 1px 4px rgba(0,0,0,.5); }
.sp-rhythm-result-card { width: min(520px,calc(100vw - 32px)); display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 24px 24px 20px; border-radius: 26px; border: 1px solid rgba(190,190,255,.30); background: linear-gradient(155deg,rgba(56,38,128,.93),rgba(21,18,59,.96)); box-shadow: 0 24px 70px rgba(2,2,15,.55),inset 0 1px 0 rgba(255,255,255,.12); color: #f3f0ff; text-align: center; animation: sp-chat-in .22s cubic-bezier(.2,.9,.3,1.05) both; }
.sp-rhythm-rating { font-size: 68px; line-height: 1; font-weight: 900; font-style: italic; letter-spacing: .01em; color: #fff3a5; text-shadow: 0 0 28px rgba(255,246,180,.55),0 4px 0 rgba(24,17,73,.7); }
.sp-rhythm-rating[data-rating="EX"] { color: #b8edff; text-shadow: 0 0 28px rgba(142,227,255,.55),0 4px 0 rgba(24,17,73,.7); }
.sp-rhythm-rating[data-rating="AA"] { color: #e3c4ff; text-shadow: 0 0 28px rgba(208,164,255,.55),0 4px 0 rgba(24,17,73,.7); }
.sp-rhythm-rating[data-rating="A"] { color: #ffc6a6; text-shadow: 0 0 26px rgba(255,180,138,.46),0 4px 0 rgba(24,17,73,.7); }
.sp-rhythm-rating[data-rating="B"] { color: #9fe8dd; text-shadow: 0 0 26px rgba(140,228,216,.4),0 4px 0 rgba(24,17,73,.7); }
.sp-rhythm-rating[data-rating="C"] { color: #cfd8f2; text-shadow: 0 4px 0 rgba(24,17,73,.7); }
.sp-rhythm-rating[data-rating="D"] { color: #b4b2ce; text-shadow: 0 4px 0 rgba(24,17,73,.7); }
.sp-rhythm-result-score { color: #f7f3ff; font-size: 30px; line-height: 1.2; font-weight: 800; letter-spacing: .03em; font-variant-numeric: tabular-nums; }
.sp-rhythm-result-best { min-height: 17px; color: #ffd88e; font-size: 11.5px; line-height: 1.4; font-weight: 700; }
.sp-rhythm-stats { width: 100%; display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 7px; margin-top: 8px; }
.sp-rhythm-stat { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 8px 4px; border-radius: 12px; border: 1px solid rgba(170,180,255,.16); background: rgba(15,13,48,.48); }
.sp-rhythm-stat-label { color: #c2c2e8; font-size: 9px; line-height: 1.25; font-weight: 800; letter-spacing: .06em; }
.sp-rhythm-stat-value { color: #fff; font-size: 22px; line-height: 1.15; font-weight: 800; font-variant-numeric: tabular-nums; }
.sp-rhythm-stat.is-critical .sp-rhythm-stat-label,.sp-rhythm-stat.is-critical .sp-rhythm-stat-value { color: #ffe8a0; }
.sp-rhythm-stat.is-perfect .sp-rhythm-stat-label,.sp-rhythm-stat.is-perfect .sp-rhythm-stat-value { color: #9cd5ff; }
.sp-rhythm-stat.is-far .sp-rhythm-stat-label,.sp-rhythm-stat.is-far .sp-rhythm-stat-value { color: #ffa7d8; }
.sp-rhythm-stat.is-lost .sp-rhythm-stat-label,.sp-rhythm-stat.is-lost .sp-rhythm-stat-value { color: #aaa7c6; }
.sp-rhythm-result-meta { margin-top: 2px; color: #c1bfe6; font-size: 10.5px; line-height: 1.4; }
.sp-rhythm-result-actions { width: 100%; display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 10px; }
.sp-rhythm-result-btn { appearance: none; min-height: 36px; padding: 0 14px; border-radius: 11px; border: 1px solid rgba(180,188,255,.27); background: rgba(255,255,255,.06); color: #f3efff; font: inherit; font-size: 12px; font-weight: 700; cursor: pointer; transition: background .15s ease,border-color .15s ease,transform .15s ease; }
.sp-rhythm-result-btn:hover { transform: translateY(-1px); background: rgba(255,255,255,.12); border-color: rgba(190,205,255,.55); }
.sp-rhythm-result-btn.is-retry { border-color: rgba(255,255,255,.22); background: linear-gradient(140deg,#6c55d9,#a37df0); color: #fff; }
.sp-rhythm-result-btn.is-exit { background: transparent; color: #cfc9ec; }
.sp-rhythm-result-btn:focus-visible { outline: 2px solid #a9dbff; outline-offset: 2px; }
@keyframes sp-rhythm-judge { 0% { opacity: 0; transform: translate(-50%,-50%) scale(.72) translateY(8px); } 18% { opacity: 1; transform: translate(-50%,-50%) scale(1.08) translateY(0); } 70% { opacity: 1; transform: translate(-50%,-50%) scale(1); } 100% { opacity: 0; transform: translate(-50%,-64%) scale(.98); } }
@media (max-width: 900px) {
  .sp-rhythm-song-pane { flex-basis: 230px; width: 230px; }
  .sp-rhythm-side { flex-basis: 230px; width: 230px; }
}
@keyframes sp-rhythm-select-in { from { opacity: 0; transform: translate(-50%,-50%) scale(.96); } to { opacity: 1; transform: translate(-50%,-50%) scale(1); } }
@keyframes sp-rhythm-fx-ring { 0% { opacity: .95; transform: scale(.2); } 55% { opacity: .7; } 100% { opacity: 0; transform: scale(1.55); } }
@keyframes sp-rhythm-fx-core { 0% { opacity: 0; transform: scale(.2) rotate(0deg); } 22% { opacity: 1; transform: scale(1.12) rotate(8deg); } 100% { opacity: 0; transform: scale(.68) rotate(26deg) translateY(-7px); } }
@keyframes sp-rhythm-fx-stars { 0% { opacity: 0; transform: scale(.3) rotate(0deg); } 18% { opacity: 1; } 68% { opacity: .88; } 100% { opacity: 0; transform: scale(1.45) rotate(36deg); } }

/* Keyframes. */
@keyframes sp-sway { 0%,100% { transform: rotate(-1.2deg); } 50% { transform: rotate(1.2deg); } }
@keyframes sp-sway-small { 0%,100% { transform: rotate(-.7deg); } 50% { transform: rotate(.8deg); } }
@keyframes sp-read-sway { 0%,100% { transform: rotate(1.1deg); } 50% { transform: rotate(2.7deg); } }
@keyframes sp-write-sway { 0%,100% { transform: rotate(-.8deg); } 50% { transform: rotate(.8deg); } }
@keyframes sp-search-sway { 0%,100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
@keyframes sp-celebrate-sway { 0%,100% { transform: rotate(-3.4deg); } 50% { transform: rotate(3.4deg); } }
@keyframes sp-sad-sway { 0%,100% { transform: rotate(.3deg); } 50% { transform: rotate(2.2deg); } }
@keyframes sp-sulk-sway { 0%,100% { transform: rotate(-.9deg); } 50% { transform: rotate(.9deg); } }
@keyframes sp-music-sway { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }
@keyframes sp-bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
@keyframes sp-wait-bob { 0%,100% { transform: translateY(0); } 48% { transform: translateY(-6px); } 62% { transform: translateY(0); } }
@keyframes sp-jump { 0%,100% { transform: translateY(0) scale(1,1); } 12% { transform: translateY(2px) scale(1.03,.95); } 45% { transform: translateY(-22px) scale(.985,1.025); } 64% { transform: translateY(0) scale(1.03,.96); } 82% { transform: translateY(-4px) scale(1,1); } }
@keyframes sp-sad-bob { 0%,100% { transform: translateY(1px); } 50% { transform: translateY(5px); } }
@keyframes sp-sulk-bob { 0%,100% { transform: translateX(-1.5px); } 50% { transform: translateX(1.5px); } }
@keyframes sp-breathe { 0%,100% { transform: scale(1,1); } 50% { transform: scale(1.008,.992); } }
@keyframes sp-pat-bounce { 0% { transform: translateY(0) scale(1); } 30% { transform: translateY(-8px) scale(1.035,.98); } 55% { transform: translateY(0) scale(.98,1.025); } 76% { transform: translateY(-3px) scale(1.01,.995); } 100% { transform: none; } }
@keyframes sp-poke-jolt { 0%,100% { transform: none; } 18% { transform: translateX(-7px) rotate(-2deg); } 38% { transform: translateX(6px) rotate(2deg); } 58% { transform: translateX(-4px); } 78% { transform: translateX(2px); } }
@keyframes sp-play-hop { 0% { transform: none; } 20% { transform: translateY(-15px) rotate(-5deg) scale(1.02,.99); } 45% { transform: translateY(0) rotate(0) scale(.98,1.03); } 64% { transform: translateY(-11px) rotate(5deg) scale(1.01,.995); } 82% { transform: translateY(0) scale(1.01,.99); } 100% { transform: none; } }
@keyframes sp-nom { 0%,100% { transform: none; } 25% { transform: scale(1.035,.97) translateY(2px); } 55% { transform: scale(.975,1.025) translateY(-3px); } 80% { transform: scale(1.015,.99); } }
@keyframes sp-ear-left { 0%, 9%, 15%, 46%, 50%, 100% { transform: rotate(0deg); } 10.5% { transform: rotate(-6deg); } 12% { transform: rotate(-1.2deg); } 13.5% { transform: rotate(-0.5deg); } 47.2% { transform: rotate(-4.5deg); } 48.5% { transform: rotate(-1.1deg); } }
@keyframes sp-ear-right { 0%, 7%, 12.5%, 60%, 64%, 70%, 72.5%, 100% { transform: rotate(0deg); } 8.2% { transform: rotate(6deg); } 9.7% { transform: rotate(1.4deg); } 11.2% { transform: rotate(0.5deg); } 61.2% { transform: rotate(5deg); } 62.5% { transform: rotate(1.2deg); } 71% { transform: rotate(3deg); } }
@keyframes sp-nod-body { 0%,100% { transform: none; } 16% { transform: translateY(5px) rotate(-1.2deg) scale(1.006,.975); } 32% { transform: translateY(8px) rotate(-1.5deg) scale(1.008,.962); } 50% { transform: translateY(-1px) rotate(0deg) scale(1,1.003); } 66% { transform: translateY(6px) rotate(-1deg) scale(1.006,.971); } 82% { transform: translateY(0) rotate(0deg) scale(1); } 92% { transform: translateY(2px) scale(1.002,.99); } }
@keyframes sp-nod-mark { 0%,100% { opacity: 0; transform: translateY(-5px) scale(.9); } 18%,44%,70% { opacity: 1; transform: translateY(2px) scale(1); } 31%,57% { opacity: .72; transform: translateY(-2px) scale(.97); } }
@keyframes sp-bubble-in { from { opacity: 0; transform: translateY(5px) scale(.92); } to { opacity: 1; transform: none; } }
@keyframes sp-menu-in { from { opacity: 0; transform: translateY(-4px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes sp-chat-in { from { opacity: 0; transform: translateY(7px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes sp-chat-dot { 0%, 80%, 100% { opacity: .28; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-2px); } }
@keyframes sp-clone-bob { 0%,100% { transform: translateY(0) rotate(-3deg); } 50% { transform: translateY(-6px) rotate(3deg); } }
@keyframes sp-twinkle { 0%,100% { opacity: .25; transform: scale(.72) rotate(0deg); } 50% { opacity: 1; transform: scale(1.12) rotate(16deg); } }
@keyframes sp-particle-rise { 0% { opacity: 0; transform: translate(-50%,-50%) scale(.3) rotate(0deg); } 16% { opacity: 1; } 72% { opacity: 1; } 100% { opacity: 0; transform: translate(calc(-50% + var(--sp-dx,0px)), calc(-50% + var(--sp-dy,-70px))) scale(var(--sp-scale,1)) rotate(var(--sp-rot,20deg)); } }
@keyframes sp-feed-float { from { transform: translate(-50%,-50%) rotate(-8deg) scale(.98); } to { transform: translate(-50%,-55%) rotate(-3deg) scale(1.02); } }
@keyframes sp-feed-drop { 0% { opacity: 0; transform: translate(-50%,-50%) scale(1.25) rotate(-8deg); } 60% { opacity: 1; transform: translate(-50%,-50%) scale(.96) rotate(2deg); } 100% { opacity: 1; transform: translate(-50%,-50%) scale(1) rotate(0deg); } }
@keyframes sp-feed-chomp { 0%,100% { transform: translateY(0) rotate(0deg) scale(1,1); } 8% { transform: translateY(4px) rotate(-2deg) scale(1.035,.965); } 16% { transform: translateY(-4px) rotate(2deg) scale(.985,1.02); } 24% { transform: translateY(4px) rotate(-2.2deg) scale(1.04,.96); } 32% { transform: translateY(-5px) rotate(2.4deg) scale(.98,1.025); } 41% { transform: translateY(4px) rotate(-2deg) scale(1.035,.965); } 51% { transform: translateY(-4px) rotate(2deg) scale(.985,1.02); } 62% { transform: translateY(3px) rotate(-1.8deg) scale(1.025,.975); } 73% { transform: translateY(-4px) rotate(1.8deg) scale(.99,1.015); } 85% { transform: translateY(1px) rotate(-.6deg) scale(1.006,.992); } }
@keyframes sp-steam-rise { 0% { opacity: 0; transform: translateY(4px) scale(.5); } 22% { opacity: .95; } 100% { opacity: 0; transform: translateY(-34px) scale(1.35); } }
@keyframes sp-icon-tilt { 0%,100% { transform: rotate(-7deg); } 50% { transform: rotate(5deg); } }
@keyframes sp-icon-write { 0%,100% { transform: rotate(-8deg) translate(0,0); } 50% { transform: rotate(3deg) translate(1px,-1px); } }
@keyframes sp-icon-bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-2px); } }
@keyframes sp-blink { 0%,45% { opacity: 1; } 55%,100% { opacity: .15; } }
@keyframes sp-icon-search { 0%,100% { transform: translate(-2px,-1px) rotate(-6deg); } 50% { transform: translate(2px,2px) rotate(7deg); } }
@keyframes sp-dot-pulse { 0%,100% { opacity: .28; transform: scale(.75); } 45% { opacity: 1; transform: scale(1.08); } }
@keyframes sp-icon-pulse { 0%,100% { transform: scale(.9); opacity: .78; } 50% { transform: scale(1.12); opacity: 1; } }
@keyframes sp-spin { to { transform: rotate(360deg); } }
@keyframes sp-icon-droop { 0%,100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(2px) rotate(4deg); } }
@keyframes sp-bell-ring { 0%,38%,100% { transform: rotate(0deg); } 46% { transform: rotate(-11deg); } 54% { transform: rotate(9deg); } 62% { transform: rotate(-6deg); } 70% { transform: rotate(3deg); } }

@media (prefers-reduced-motion: reduce) {
  .sp-rig, .sp-reaction, .sp-sway, .sp-bob, .sp-breath, .sp-ear, .sp-activity-icon svg, .sp-dot, .sp-caret, .sp-bubble, .sp-menu, .sp-chat, .sp-typing-dots i, .sp-particle, .sp-spark, .sp-clone, .sp-steam span, .sp-menu-btn, .sp-restore, .sp-gesture, .sp-feed-cursor, .sp-feed-treat, .sp-feed-hint, .sp-root.sp-feed-eating .sp-breath {
    animation: none !important;
    transition: none !important;
  }
  .sp-particle { display: none; }
}
`

    // ---------------------------------------------------------------------
    // The component
    // ---------------------------------------------------------------------
      function StarPet(props) {
        const t = props.t
      const viewport = useViewport()
      const pending = props.useSessionStatus(selectPending)
      const [prefs, setPrefs] = React.useState(loadPrefs)
      const [remote, setRemote] = React.useState(INITIAL_REMOTE)
      const [bubble, setBubble] = React.useState(null)
      const [particles, setParticles] = React.useState([])
      const [anger, setAnger] = React.useState(0)
      const [sulkUntil, setSulkUntil] = React.useState(0)
      const [celebrateUntil, setCelebrateUntil] = React.useState(0)
      const [sadUntil, setSadUntil] = React.useState(0)
      const [reaction, setReaction] = React.useState(null)
      const [menu, setMenu] = React.useState(null)
      const [nookMenu, setNookMenu] = React.useState(null)
      const [nookDragging, setNookDragging] = React.useState(false)
      const [dragging, setDragging] = React.useState(false)
      const [dragTilt, setDragTilt] = React.useState(0)
      const [earsReady, setEarsReady] = React.useState(false)
      const [chatOpen, setChatOpen] = React.useState(false)
      const [chatPos, setChatPos] = React.useState({ x: 12, y: 12 })
      const [chatMessages, setChatMessages] = React.useState(loadChatMessages)
      const [memoryMessages, setMemoryMessages] = React.useState([])
      const [memoryLoaded, setMemoryLoaded] = React.useState(false)
      const [chatDraft, setChatDraft] = React.useState('')
      const [chatBusy, setChatBusy] = React.useState(false)
      const [apiInfo, setApiInfo] = React.useState({ loaded: false, configured: false, hasKey: false, baseUrl: DEFAULT_API_BASE, model: DEFAULT_API_MODEL, protocol: 'auto' })
      const [apiSetup, setApiSetup] = React.useState(false)
      const [apiForm, setApiForm] = React.useState({ apiKey: '', baseUrl: DEFAULT_API_BASE, model: DEFAULT_API_MODEL, protocol: 'auto' })
      const [apiSaving, setApiSaving] = React.useState(false)
      const [showApiKey, setShowApiKey] = React.useState(false)
      const [chatError, setChatError] = React.useState(null)
      const [libraryOpen, setLibraryOpen] = React.useState(false)
      const [libraryTracks, setLibraryTracks] = React.useState([])
      const [libraryDirectory, setLibraryDirectory] = React.useState('')
      const [libraryLoaded, setLibraryLoaded] = React.useState(false)
      const [libraryLoading, setLibraryLoading] = React.useState(false)
      const [libraryBusy, setLibraryBusy] = React.useState(false)
      const [libraryProgress, setLibraryProgress] = React.useState('')
      const [libraryError, setLibraryError] = React.useState('')
      const [libraryNotice, setLibraryNotice] = React.useState('')
      const [libraryPlayerTrackId, setLibraryPlayerTrackId] = React.useState(null)
      const [libraryPlayerPlaying, setLibraryPlayerPlaying] = React.useState(false)
      const [libraryPlayerLoading, setLibraryPlayerLoading] = React.useState(false)
      const [libraryPlayerPosition, setLibraryPlayerPosition] = React.useState(0)
      const [libraryPlayerDuration, setLibraryPlayerDuration] = React.useState(0)
      const [libraryPlayerMode, setLibraryPlayerMode] = React.useState(() => loadLibraryPlayerSettings().mode)
      const [libraryVolume, setLibraryVolume] = React.useState(() => loadLibraryPlayerSettings().volume)
      const [libraryPlayerError, setLibraryPlayerError] = React.useState('')
      const [libraryCoverFailedId, setLibraryCoverFailedId] = React.useState(null)
      const [libraryArtworkVersion, setLibraryArtworkVersion] = React.useState(0)
      const [libraryEditorOpen, setLibraryEditorOpen] = React.useState(false)
      const [libraryEditorTitle, setLibraryEditorTitle] = React.useState('')
      const [libraryEditorArtist, setLibraryEditorArtist] = React.useState('')
      const [libraryEditorArtwork, setLibraryEditorArtwork] = React.useState('')
      const [libraryEditorArtworkName, setLibraryEditorArtworkName] = React.useState('')
      const [libraryEditorError, setLibraryEditorError] = React.useState('')
      const [libraryEditorBusy, setLibraryEditorBusy] = React.useState(false)
      const [feedStage, setFeedStage] = React.useState(null)
      const [feedPointer, setFeedPointer] = React.useState(null)
      const [feedTreat, setFeedTreat] = React.useState(null)
      const [feedWalk, setFeedWalk] = React.useState(null)
      const [musicReady, setMusicReady] = React.useState(false)
      const [musicFailed, setMusicFailed] = React.useState(false)
      const [hugReady, setHugReady] = React.useState(false)
      const [runReady, setRunReady] = React.useState(false)
      const [feedRunDir, setFeedRunDir] = React.useState('left')
      const [nookReturning, setNookReturning] = React.useState(false)
      const [nookWalk, setNookWalk] = React.useState(null)
      const [nookRunDir, setNookRunDir] = React.useState('left')
      const [playMode, setPlayMode] = React.useState(false)
      const [playReady, setPlayReady] = React.useState(false)
      const [rhythmView, setRhythmView] = React.useState(null)
      const [selectedSongId, setSelectedSongId] = React.useState(null)
      const [rhythmScores, setRhythmScores] = React.useState(loadRhythmScores)
      const [rhythmError, setRhythmError] = React.useState('')
      const [rhythmStarting, setRhythmStarting] = React.useState(false)
      const [rhythmSettingsOpen, setRhythmSettingsOpen] = React.useState(false)

      const prefsRef = React.useRef(prefs); prefsRef.current = prefs
      const sulkUntilRef = React.useRef(0); sulkUntilRef.current = sulkUntil
      const rigRef = React.useRef(null)
      const restoreRef = React.useRef(null)
      const menuRef = React.useRef(null)
      const nookMenuRef = React.useRef(null)
      const nookDragRef = React.useRef(null)
      const nookGeometryRef = React.useRef({ left: 0, top: 0, width: 124, height: 110 })
      const nookSuppressClickUntilRef = React.useRef(0)
      const dragRef = React.useRef(null)
      const geometryRef = React.useRef({})
      const bubbleSeqRef = React.useRef(0)
      const reactionSeqRef = React.useRef(0)
      const particleSeqRef = React.useRef(0)
      const bubbleTimerRef = React.useRef(null)
      const pokeResetRef = React.useRef(null)
      const sulkTimerRef = React.useRef(null)
      const celebrateTimerRef = React.useRef(null)
      const sadTimerRef = React.useRef(null)
      const reactionTimerRef = React.useRef(null)
      const particleTimersRef = React.useRef(new Set())
      const reactionRef = React.useRef(null)
      const lastGreetAtRef = React.useRef(Date.now())
      const busyUiRef = React.useRef(false)
      const chatInputRef = React.useRef(null)
      const chatLogRef = React.useRef(null)
      const chatAbortRef = React.useRef(null)
      const chatMessageSeqRef = React.useRef(0)
      const chatMemoryReadyRef = React.useRef(false)
      const libraryInputRef = React.useRef(null)
      const libraryArtworkInputRef = React.useRef(null)
      const libraryEditorTitleRef = React.useRef(null)
      const libraryEditorOpenRef = React.useRef(false)
      const libraryCloseRef = React.useRef(null)
      const libraryAudioRef = React.useRef(null)
      const libraryAudioSourceIdRef = React.useRef(null)
      const libraryAudioBlobUrlRef = React.useRef('')
      const libraryAudioLoadRef = React.useRef(null)
      const libraryTracksRef = React.useRef([])
      const librarySeekInputRef = React.useRef(null)
      const libraryVolumeInputRef = React.useRef(null)
      const libraryRangeDragRef = React.useRef(null)
      const librarySeekPendingRef = React.useRef(null)
      const libraryPlayerTrackIdRef = React.useRef(null)
      const libraryPlayerModeRef = React.useRef('list-loop')
      const libraryVolumeRef = React.useRef(1)
      const libraryShuffleBagRef = React.useRef([])
      const libraryPlayerHistoryRef = React.useRef([])
      const rhythmRef = React.useRef(null)
      const rhythmAudioRef = React.useRef(null)
      const rhythmRafRef = React.useRef(0)
      const rhythmNoteRefs = React.useRef(new Map())
      const rhythmScoreRef = React.useRef(null)
      const rhythmComboRef = React.useRef(null)
      const rhythmJudgeRef = React.useRef(null)
      const rhythmKeyRefs = React.useRef([])
      const rhythmFieldRef = React.useRef(null)
      const rhythmJudgeAnimRef = React.useRef(null)
      const rhythmNotesLayerRef = React.useRef(null)
      const rhythmFxLayerRef = React.useRef(null)
      const rhythmFpsRef = React.useRef(null)
      const rhythmRunSeqRef = React.useRef(0)
      const rhythmScoresRef = React.useRef(rhythmScores)
      rhythmScoresRef.current = rhythmScores
      libraryTracksRef.current = libraryTracks
      libraryEditorOpenRef.current = libraryEditorOpen
      libraryPlayerTrackIdRef.current = libraryPlayerTrackId
      libraryPlayerModeRef.current = libraryPlayerMode
      libraryVolumeRef.current = libraryVolume
      const lastPointerRef = React.useRef(null)
      const feedRafRef = React.useRef(0)
      const nookRafRef = React.useRef(0)
      const feedEatTimerRef = React.useRef(null)
      const feedExtraTimersRef = React.useRef(new Set())
      const feedWasSulkingRef = React.useRef(false)

      const width = widthFor(prefs.size, viewport.w)
      const height = Math.round(width * ART_RATIO)
      const widthRef = React.useRef(width)
      widthRef.current = width
      const bottomPad = bottomPadFor(viewport.h)
      const freeW = Math.max(0, viewport.w - width - SIDE_PAD * 2)
      const freeH = Math.max(0, viewport.h - height - TOP_PAD - bottomPad)
      const left = Math.round(SIDE_PAD + prefs.xPct * freeW)
      const top = Math.round(TOP_PAD + prefs.yPct * freeH)
      const onLeft = left + width / 2 < viewport.w / 2
      geometryRef.current = { vw: viewport.w, vh: viewport.h, width, height, freeW, freeH, left, top }
      reactionRef.current = reaction
      busyUiRef.current = Boolean(menu) || chatOpen || libraryOpen || dragging || feedStage !== null || nookReturning || playMode || prefs.collapsed === true

      const now = Date.now()
      const systemMusicPlaying = remote.audio?.playing === true
      const audioPlaying = systemMusicPlaying && feedStage === null
      // Detection only drives her listening look. It never guards 去陪我玩 or
      // changes the picker/game; the guard was removed in v4.8.0.
      const playActive = playMode
      // Transient modes override the agent's live activity, except that an
      // angry sulk wins until she is patted or calms down by herself.
      let mode = 'idle'
      if (sulkUntil > now) mode = 'sulk'
      else if (playActive) mode = 'play'
      else if (pending) mode = 'waiting'
      else if (celebrateUntil > now) mode = 'celebrate'
      else if (sadUntil > now) mode = 'sad'
      else if (audioPlaying) mode = 'music'
      else if (remote.busy) mode = remote.mode && remote.mode !== 'idle' ? remote.mode : 'thinking'

      if (mode === 'idle' || !MODE_KEY[mode]) mode = mode === 'idle' ? 'idle' : 'other'

      const scheduleRef = React.useCallback((ref, fn, ms) => {
        if (ref.current) clearTimeout(ref.current)
        ref.current = setTimeout(() => { ref.current = null; fn() }, ms)
      }, [])
      const cancelRef = React.useCallback((ref) => {
        if (ref.current) { clearTimeout(ref.current); ref.current = null }
      }, [])

      const showBubble = React.useCallback((text, ttl = 3000, kind = 'normal') => {
        const id = ++bubbleSeqRef.current
        // Her catchphrase is the adverb “极其” (extremely), never a self-reference.
        // Every spoken bubble must contain it; a missed future line gets an
        // adverb phrase appended rather than her name prefixed.
        const spoken = String(text).includes('极其') ? String(text) : `${text}～极其可爱！`
        setBubble({ id, text: spoken, kind })
        if (bubbleTimerRef.current) { clearTimeout(bubbleTimerRef.current); bubbleTimerRef.current = null }
        if (ttl > 0) {
          bubbleTimerRef.current = setTimeout(() => {
            bubbleTimerRef.current = null
            setBubble((current) => (current && current.id === id ? null : current))
          }, ttl)
        }
      }, [])

      // Rhythm input: DFJK are captured only while a song is running. Escape
      // pauses/resumes during play and exits the song picker while selecting.
      React.useEffect(() => {
        const onGameKey = (event) => {
          const session = rhythmRef.current
          if (session) {
            if (event.code === 'Escape') {
              event.preventDefault()
              event.stopPropagation()
              if (event.repeat) return
              if (session.status === 'playing') pauseRhythm()
              else if (session.status === 'paused') resumeRhythm()
              else if (session.status === 'result') exitRhythmToSelect()
              return
            }
            if (RHYTHM_KEY_CODES.includes(event.code)) {
              event.preventDefault()
              event.stopPropagation()
              if (event.repeat) return
              if (session.status === 'playing') rhythmPressKey(event.code)
            }
            return
          }
          if (playMode && event.code === 'Escape') {
            event.preventDefault()
            event.stopPropagation()
            endPlay()
          }
        }
        const onGameKeyUp = (event) => {
          const lane = RHYTHM_KEY_CODES.indexOf(event.code)
          if (lane < 0) return
          const keyEl = rhythmKeyRefs.current[lane]
          if (keyEl) keyEl.classList.remove('is-active')
        }
        window.addEventListener('keydown', onGameKey, true)
        window.addEventListener('keyup', onGameKeyUp, true)
        return () => {
          window.removeEventListener('keydown', onGameKey, true)
          window.removeEventListener('keyup', onGameKeyUp, true)
        }
      }, [playMode, rhythmView])

      // Cache the playfield height: the frame loop never forces layout reads.
      React.useEffect(() => {
        const session = rhythmRef.current
        const el = rhythmFieldRef.current
        if (session && el) session.fieldHeight = el.clientHeight
      }, [viewport.w, viewport.h])

      const spawnParticles = React.useCallback((kinds) => {
        const base = ++particleSeqRef.current
        const items = kinds.map((kind, index) => ({
          id: base * 100 + index,
          kind,
          x: 44 + Math.random() * 26,
          y: 24 + Math.random() * 16,
          dx: Math.round(Math.random() * 96 - 48),
          dy: Math.round(-(48 + Math.random() * 62)),
          rot: Math.round(Math.random() * 72 - 36),
          delay: Math.round(Math.random() * 150),
          dur: 1300 + Math.round(Math.random() * 480),
          scale: +(0.74 + Math.random() * 0.46).toFixed(2),
          size: Math.round(widthRef.current * (0.08 + Math.random() * 0.045)),
        }))
        setParticles((prev) => [...prev.slice(-28), ...items])
        const timer = setTimeout(() => {
          particleTimersRef.current.delete(timer)
          setParticles((prev) => prev.filter((item) => !items.includes(item)))
        }, 2200)
        particleTimersRef.current.add(timer)
      }, [])

      const loadApiConfigFromHost = React.useCallback(async () => {
        try {
          const response = await fetch(CHAT_CONFIG_URL, { credentials: 'same-origin', cache: 'no-store' })
          let data = null
          try { data = await response.json() } catch (error) { /* non-JSON error */ }
          if (!response.ok || !data || data.ok !== true) throw new Error('chat config unavailable')
          const next = {
            loaded: true, configured: data.configured === true, hasKey: data.hasKey === true,
            baseUrl: typeof data.baseUrl === 'string' && data.baseUrl ? data.baseUrl : DEFAULT_API_BASE,
            model: typeof data.model === 'string' && data.model ? data.model : DEFAULT_API_MODEL,
            protocol: data.protocol === 'gemini' || data.protocol === 'openai' ? data.protocol : 'auto',
          }
          setApiInfo(next)
          setApiForm((prev) => ({ ...prev, baseUrl: next.baseUrl, model: next.model, protocol: next.protocol }))
          if (!next.configured) setApiSetup(true)
          return next
        } catch (error) {
          const fallback = { loaded: true, configured: false, hasKey: false, baseUrl: DEFAULT_API_BASE, model: DEFAULT_API_MODEL, protocol: 'auto' }
          setApiInfo(fallback)
          setChatError((prev) => prev || { key: 'chat.err.configLoad' })
          setApiSetup(true)
          return fallback
        }
      }, [])

      React.useEffect(() => { void loadApiConfigFromHost() }, [loadApiConfigFromHost])

      // Persist position/size, debounced so a drag does not hammer localStorage.
      React.useEffect(() => {
        const timer = setTimeout(() => savePrefs(prefs), 140)
        return () => clearTimeout(timer)
      }, [prefs])

      // The visible transcript is a local screen log (localStorage). The AI
      // memory is separate: it lives in DSH credential storage and survives
      // /clear, API switches and DSH restarts. /reset clears both.
      React.useEffect(() => {
        const timer = setTimeout(() => saveChatMessages(chatMessages), 220)
        return () => clearTimeout(timer)
      }, [chatMessages])

      React.useEffect(() => {
        if (!chatMemoryReadyRef.current) return
        const timer = setTimeout(() => { postChatMemory(memoryMessages).catch(() => { /* keep current memory */ }) }, 220)
        return () => clearTimeout(timer)
      }, [memoryMessages])

      React.useEffect(() => {
        let cancelled = false
        const localVisible = loadChatMessages()
        const localMemory = chatMemoryOnly(localVisible)
        ;(async () => {
          let remote = []
          try {
            const response = await fetch(CHAT_HISTORY_URL, { credentials: 'same-origin', cache: 'no-store' })
            let data = null
            try { data = await response.json() } catch (error) { /* fall back to local memory */ }
            if (response.ok && data && data.ok === true) remote = chatMemoryOnly(cleanChatMessages(data.messages))
          } catch (error) { /* keep the local memory if Host storage is unavailable */ }
          if (cancelled) return
          chatMemoryReadyRef.current = true
          if (remote.length > 0 && remote.length >= localMemory.length) {
            setMemoryMessages(remote)
            if (localVisible.length === 0) setChatMessages(remote)
          } else if (localMemory.length > 0) {
            setMemoryMessages(localMemory)
            if (localVisible.length === 0) setChatMessages(localMemory)
            try { await postChatMemory(localMemory) } catch (error) { /* local memory still works */ }
          }
          if (!cancelled) setMemoryLoaded(true)
        })()
        return () => { cancelled = true }
      }, [])

      // Clean up every timer owned by this component.
      React.useEffect(() => () => {
        if (chatAbortRef.current) { try { chatAbortRef.current.abort() } catch (error) { /* ignore */ } chatAbortRef.current = null }
        if (feedRafRef.current) cancelAnimationFrame(feedRafRef.current)
        if (nookRafRef.current) cancelAnimationFrame(nookRafRef.current)
        if (typeof stopLibraryRangeDrag === 'function') stopLibraryRangeDrag()
        cancelPendingLibraryAudioLoad()
        if (rhythmRafRef.current) cancelAnimationFrame(rhythmRafRef.current)
        if (rhythmAudioRef.current) { try { rhythmAudioRef.current.pause() } catch (error) { /* ignore */ } }
        if (libraryAudioRef.current) {
          try {
            libraryAudioRef.current.pause()
            libraryAudioRef.current.removeAttribute('src')
            libraryAudioRef.current.load?.()
          } catch (error) { /* ignore */ }
          libraryAudioRef.current = null
        }
        releaseLibraryAudioBlob()
        if (feedEatTimerRef.current) clearTimeout(feedEatTimerRef.current)
        for (const timer of feedExtraTimersRef.current) clearTimeout(timer)
        feedExtraTimersRef.current.clear()
        for (const ref of [bubbleTimerRef, pokeResetRef, sulkTimerRef, celebrateTimerRef, sadTimerRef, reactionTimerRef]) {
          if (ref.current) clearTimeout(ref.current)
        }
        for (const timer of particleTimersRef.current) clearTimeout(timer)
        particleTimersRef.current.clear()
      }, [])

      // Preload the ear-less base and the two independent cat-ear layers. Show
      // the original single image until all three are ready, then use the rig
      // so the ears can twitch behind the hair without any visible flash.
      React.useEffect(() => {
        let cancelled = false
        let loaded = 0
        const images = []
        for (const url of [EAR_BASE_URL, EAR_LEFT_URL, EAR_RIGHT_URL]) {
          const img = new Image()
          img.onload = () => {
            if (cancelled) return
            loaded += 1
            if (loaded === 3) setEarsReady(true)
          }
          img.onerror = () => { if (!cancelled) setEarsReady(false) }
          img.src = url
          images.push(img)
        }
        return () => {
          cancelled = true
          for (const img of images) { img.onload = null; img.onerror = null }
        }
      }, [])

      // Warm the treat cursor, hugging pose and side-facing run art so the first feeding starts
      // without a flash; if either is unavailable the normal pose still works.
      React.useEffect(() => {
        let cancelled = false
        const loaded = new Set()
        const images = []
        const timers = new Set()
        const load = (url, attempt) => {
          const img = new Image()
          images.push(img)
          img.onload = () => {
            if (cancelled) return
            loaded.add(url)
            if (loaded.has(TREAT_URL) && loaded.has(HUG_URL)) setHugReady(true)
            if (loaded.has(RUN_LEFT_URL) && loaded.has(RUN_RIGHT_URL)) setRunReady(true)
            if (loaded.has(MUSIC_URL)) { setMusicReady(true); setMusicFailed(false) }
            if (loaded.has(PLAY_URL)) setPlayReady(true)
          }
          img.onerror = () => {
            if (cancelled) return
            if (attempt < 2) {
              const timer = setTimeout(() => {
                timers.delete(timer)
                if (!cancelled) load(url, attempt + 1)
              }, 420)
              timers.add(timer)
            }
          }
          img.src = attempt === 0 ? url : `${url}&retry=${attempt}`
        }
        for (const url of [TREAT_URL, HUG_URL, RUN_LEFT_URL, RUN_RIGHT_URL, BUBBLE_URL, MUSIC_URL, NOOK_URL, PLAY_URL]) load(url, 0)
        return () => {
          cancelled = true
          for (const timer of timers) clearTimeout(timer)
          for (const img of images) { img.onload = null; img.onerror = null }
        }
      }, [])

      // Remember the last pointer location so the treat can appear right under
      // the cursor the moment feeding starts. This stays strictly inside the
      // DSH page (window pointer events only).
      React.useEffect(() => {
        const onMove = (event) => { lastPointerRef.current = { x: event.clientX, y: event.clientY } }
        window.addEventListener('pointermove', onMove, { passive: true })
        return () => window.removeEventListener('pointermove', onMove)
      }, [])

      React.useEffect(() => {
        if (feedStage !== 'placing' && feedStage !== 'moving') return
        const onKey = (event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          event.stopPropagation()
          event.stopImmediatePropagation()
          cancelFeeding(true)
        }
        window.addEventListener('keydown', onKey, true)
        return () => window.removeEventListener('keydown', onKey, true)
      }, [feedStage])

      // Active greeting: every mount she gives a proactive nod.
      // First-time visitors get the controls hint alongside the silent nod.
      React.useEffect(() => {
        const timer = setTimeout(() => {
          if (prefsRef.current.collapsed) return
          if (!prefsRef.current.greeted) {
            showBubble(t('hello'), 5800, 'happy')
            setPrefs((prev) => (prev.greeted ? prev : { ...prev, greeted: true }))
            nodHello(false)
          } else {
            nodHello(true)
          }
        }, 750)
        return () => clearTimeout(timer)
      }, [])

      // Proactive nods: periodically while she is idle on the page, and when
      // the user returns to the app after being away for a little while.
      React.useEffect(() => {
        let periodicTimer = 0
        const canGreet = () => !prefsRef.current.collapsed && !busyUiRef.current
          && sulkUntilRef.current <= Date.now() && !reactionRef.current
        const schedulePeriodic = () => {
          periodicTimer = setTimeout(() => {
            if (!document.hidden && canGreet()) nodHello(false)
            schedulePeriodic()
          }, 30000 + Math.floor(Math.random() * 12000))
        }
        const onReturn = () => {
          if (document.hidden || !canGreet()) return
          if (Date.now() - lastGreetAtRef.current < 15000) return
          nodHello(true)
        }
        schedulePeriodic()
        document.addEventListener('visibilitychange', onReturn)
        window.addEventListener('focus', onReturn)
        return () => {
          clearTimeout(periodicTimer)
          document.removeEventListener('visibilitychange', onReturn)
          window.removeEventListener('focus', onReturn)
        }
      }, [])

      // Poll the Host monitor. Polling pauses (slows) when the page is hidden.
      React.useEffect(() => {
        let stopped = false
        let inFlight = false
        let timerId = 0
        let controller = null
        let cursor = null
        let prevBusy = null
        let failures = 0

        const handleEvent = (event, ts) => {
          if (!event || typeof event.type !== 'string') return
          const sulking = sulkUntilRef.current > ts
          if (event.type === 'turn-complete') {
            if (sulking) return
            cancelRef(sadTimerRef)
            setSadUntil(0)
            setCelebrateUntil(ts + CELEBRATE_MS)
            scheduleRef(celebrateTimerRef, () => setCelebrateUntil(0), CELEBRATE_MS)
            showBubble(pickLine(t, 'complete', 3), 4600, 'happy')
            spawnParticles(['star', 'heart', 'star', 'star', 'heart', 'star', 'heart', 'star', 'star', 'heart'])
          } else if (event.type === 'turn-error') {
            if (sulking) return
            cancelRef(celebrateTimerRef)
            setCelebrateUntil(0)
            setSadUntil(ts + SAD_MS)
            scheduleRef(sadTimerRef, () => setSadUntil(0), SAD_MS)
            showBubble(pickLine(t, 'error', 2), 4600, 'sad')
          } else if (event.type === 'turn-aborted') {
            if (sulking) return
            cancelRef(celebrateTimerRef)
            cancelRef(sadTimerRef)
            setCelebrateUntil(0)
            setSadUntil(0)
            showBubble(t('aborted'), 3400, 'normal')
          } else if (event.type === 'subagent-start') {
            if (sulking) return
            showBubble(t('subagent.start'), 2400, 'happy')
            spawnParticles(['star', 'star', 'star'])
          } else if (event.type === 'subagent-end') {
            if (sulking) return
            showBubble(t('subagent.end'), 2000, 'normal')
          }
        }

        const tick = async () => {
          if (stopped || inFlight) return
          // Pause Host polling during a rhythm session: gameplay must not re-render
          // the pet or compete for the renderer while notes are falling.
          if (rhythmRef.current) {
            timerId = setTimeout(tick, POLL_MS)
            return
          }
          if (typeof document !== 'undefined' && document.hidden) {
            timerId = setTimeout(tick, 1600)
            return
          }
          inFlight = true
          controller = new AbortController()
          try {
            const url = cursor === null ? STATE_URL : `${STATE_URL}?since=${encodeURIComponent(cursor)}`
            const response = await fetch(url, { signal: controller.signal, credentials: 'same-origin', cache: 'no-store' })
            if (!response.ok) throw new Error(`star-pet state HTTP ${response.status}`)
            const data = await response.json()
            if (stopped || !data || typeof data.cursor !== 'number') return
            const ts = Date.now()
            const events = Array.isArray(data.events) ? data.events : []
            if (cursor === null) {
              // First snapshot: never replay events from before this mount.
              cursor = data.cursor
              prevBusy = !!data.busy
            } else {
              if (cursor > data.cursor) {
                // Host hot-reloaded and its counters restarted.
                cursor = data.cursor
                prevBusy = !!data.busy
              } else {
                for (const event of events) handleEvent(event, ts)
                cursor = data.cursor
                if (prevBusy === false && data.busy) {
                  if (sulkUntilRef.current <= ts) {
                    cancelRef(celebrateTimerRef)
                    cancelRef(sadTimerRef)
                    setCelebrateUntil(0)
                    setSadUntil(0)
                    showBubble(t('task.start'), 2900, 'normal')
                    spawnParticles(['star', 'star'])
                  }
                }
                prevBusy = !!data.busy
              }
            }
            const { events: _ignored, ...snapshot } = data
            if (!stopped) setRemote(snapshot)
            failures = 0
          } catch (error) {
            if (!stopped && error && error.name !== 'AbortError') failures += 1
          } finally {
            inFlight = false
            if (!stopped) {
              const delay = failures > 0 ? Math.min(4000, POLL_MS * Math.pow(2, Math.min(failures, 3))) : (typeof document !== 'undefined' && document.hidden ? 1600 : POLL_MS)
              timerId = setTimeout(tick, delay)
            }
          }
        }
        const onVisibility = () => {
          if (stopped || typeof document === 'undefined' || document.hidden || inFlight) return
          clearTimeout(timerId)
          tick()
        }
        if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisibility)
        tick()
        return () => {
          stopped = true
          clearTimeout(timerId)
          if (controller) { try { controller.abort() } catch (error) { /* ignore */ } }
          if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisibility)
        }
      }, [t, showBubble, spawnParticles, scheduleRef, cancelRef])

      // When an approval or question is waiting, chirp once.
      const prevPendingRef = React.useRef(false)
      React.useEffect(() => {
        if (pending && !prevPendingRef.current && sulkUntilRef.current <= Date.now()) {
          showBubble(t('waiting'), 3600, 'normal')
          spawnParticles(['star', 'star'])
        }
        prevPendingRef.current = pending
      }, [pending, t, showBubble, spawnParticles])

      // Keep the menu on-screen after measuring it.
      React.useEffect(() => {
        if (!menu || !menuRef.current) return
        const rect = menuRef.current.getBoundingClientRect()
        const x = clamp(menu.x, 8, Math.max(8, window.innerWidth - rect.width - 8))
        const y = clamp(menu.y, 8, Math.max(8, window.innerHeight - rect.height - 8))
        if (x !== menu.x || y !== menu.y) setMenu((current) => (current ? { ...current, x, y } : current))
      }, [menu])

      // Move focus into the freshly opened menu so arrow keys, Enter and
      // Escape behave like a standard desktop context menu.
      const menuFocusRef = React.useRef(false)
      React.useEffect(() => {
        if (!menu) { menuFocusRef.current = false; return }
        if (menuFocusRef.current || !menuRef.current) return
        menuFocusRef.current = true
        const first = menuRef.current.querySelector('button:not([disabled])')
        if (first) { try { first.focus({ preventScroll: true }) } catch (error) { first.focus() } }
      }, [menu])

      // Close the menu on outside press / Escape.
      React.useEffect(() => {
        if (!menu) return
        const onDown = (event) => {
          if (menuRef.current && !menuRef.current.contains(event.target)) setMenu(null)
        }
        const onKey = (event) => {
          if (event.key === 'Escape') {
            setMenu(null)
            if (rigRef.current) rigRef.current.focus()
          }
        }
        window.addEventListener('pointerdown', onDown, true)
        window.addEventListener('keydown', onKey)
        return () => {
          window.removeEventListener('pointerdown', onDown, true)
          window.removeEventListener('keydown', onKey)
        }
      }, [menu])

      // Close the nook's own context menu on outside press / Escape.
      React.useEffect(() => {
        if (!nookMenu) return
        const onDown = (event) => {
          if (nookMenuRef.current && !nookMenuRef.current.contains(event.target)) setNookMenu(null)
        }
        const onKey = (event) => {
          if (event.key === 'Escape') {
            setNookMenu(null)
            if (restoreRef.current) restoreRef.current.focus()
          }
        }
        window.addEventListener('pointerdown', onDown, true)
        window.addEventListener('keydown', onKey)
        return () => {
          window.removeEventListener('pointerdown', onDown, true)
          window.removeEventListener('keydown', onKey)
        }
      }, [nookMenu])

      // Chat panel: focus the composer on open, keep it above the bottom of
      // the log, allow Escape to close it, and keep it clamped to the viewport.
      React.useEffect(() => {
        if (!chatOpen || apiSetup || !apiInfo.loaded) return
        const id = requestAnimationFrame(() => {
          if (chatInputRef.current) {
            try { chatInputRef.current.focus({ preventScroll: true }) } catch (error) { chatInputRef.current.focus() }
          }
        })
        return () => cancelAnimationFrame(id)
      }, [chatOpen, apiSetup, apiInfo.loaded])
      React.useEffect(() => {
        if (!chatOpen || !chatLogRef.current) return
        chatLogRef.current.scrollTop = chatLogRef.current.scrollHeight
      }, [chatOpen, chatMessages, chatBusy])
      React.useEffect(() => {
        if (!chatOpen) return
        const onChatKey = (event) => {
          if (event.key !== 'Escape') return
          event.stopPropagation()
          setChatOpen(false)
          if (rigRef.current) rigRef.current.focus()
        }
        window.addEventListener('keydown', onChatKey)
        return () => window.removeEventListener('keydown', onChatKey)
      }, [chatOpen])
      React.useEffect(() => {
        if (!chatOpen) return
        const cw = Math.min(340, viewport.w - 24)
        const ch = Math.min(464, viewport.h - 24)
        setChatPos((prev) => {
          const x = clamp(prev.x, 12, Math.max(12, viewport.w - cw - 12))
          const y = clamp(prev.y, 12, Math.max(12, viewport.h - ch - 12))
          return x === prev.x && y === prev.y ? prev : { x, y }
        })
      }, [chatOpen, viewport.w, viewport.h])

      // Music-library panel: focus its close button, close on Escape, and keep
      // the whole panel inside the viewport after a resize.
      React.useEffect(() => {
        if (!libraryOpen) return
        const frame = requestAnimationFrame(() => {
          if (libraryCloseRef.current) {
            try { libraryCloseRef.current.focus({ preventScroll: true }) } catch (error) { libraryCloseRef.current.focus() }
          }
        })
        const onLibraryKey = (event) => {
          if (event.key !== 'Escape') return
          event.stopPropagation()
          if (libraryEditorOpenRef.current) {
            closeLibraryEditor()
            return
          }
          setLibraryOpen(false)
          if (rigRef.current) rigRef.current.focus()
        }
        window.addEventListener('keydown', onLibraryKey)
        return () => {
          cancelAnimationFrame(frame)
          window.removeEventListener('keydown', onLibraryKey)
        }
      }, [libraryOpen])
      React.useEffect(() => {
        if (!libraryOpen) return
        const cw = Math.min(LIBRARY_PANEL_WIDTH, viewport.w - 24)
        const ch = Math.min(LIBRARY_PANEL_HEIGHT, viewport.h - 24)
        setChatPos((prev) => {
          const x = clamp(prev.x, 12, Math.max(12, viewport.w - cw - 12))
          const y = clamp(prev.y, 12, Math.max(12, viewport.h - ch - 12))
          return x === prev.x && y === prev.y ? prev : { x, y }
        })
      }, [libraryOpen, viewport.w, viewport.h])

      // The library player belongs to the open library panel: dismissing that
      // panel (close button, Escape, opening chat/menu, hiding the pet, etc.)
      // pauses playback while keeping the selected track and its position.
      React.useEffect(() => {
        if (libraryOpen) return
        stopLibraryRangeDrag()
        librarySeekPendingRef.current = null
        const audio = libraryAudioRef.current
        if (audio && !audio.paused) { try { audio.pause() } catch (error) { /* ignore */ } }
        setLibraryPlayerPlaying(false)
        setLibraryPlayerLoading(false)
        setLibraryEditorOpen(false)
        setLibraryEditorError('')
        setLibraryEditorArtwork('')
        setLibraryEditorArtworkName('')
        setLibraryEditorBusy(false)
      }, [libraryOpen])
      React.useEffect(() => {
        if (libraryAudioRef.current) libraryAudioRef.current.volume = libraryVolume
      }, [libraryVolume])

      function showReaction(kind, duration) {
        const id = ++reactionSeqRef.current
        setReaction({ id, kind })
        scheduleRef(reactionTimerRef, () => setReaction((current) => (current && current.id === id ? null : current)), duration + 220)
      }

      function nodHello(speak = true) {
        if (sulkUntilRef.current > Date.now()) return
        lastGreetAtRef.current = Date.now()
        showReaction('nod', 1150)
        if (speak) showBubble(pickLine(t, 'nod', 2), 2400, 'happy')
        spawnParticles(['star', 'star'])
      }

      function clearSulk(calm) {
        cancelRef(sulkTimerRef)
        setSulkUntil(0)
        if (calm) showBubble(t('sulk.calm'), 2400, 'normal')
      }

      function pat() {
        endPlay()
        const wasSulking = sulkUntilRef.current > Date.now()
        cancelRef(pokeResetRef)
        setAnger(0)
        cancelRef(sadTimerRef)
        setSadUntil(0)
        if (wasSulking) clearSulk(false)
        showReaction('pat', 620)
        showBubble(wasSulking ? t('forgiven') : pickLine(t, 'pat', 3), wasSulking ? 3400 : 3000, 'happy')
        spawnParticles(wasSulking ? ['heart', 'heart', 'star', 'heart', 'star'] : ['heart', 'heart', 'star'])
      }

      function poke() {
        endPlay()
        const ts = Date.now()
        if (sulkUntilRef.current > ts) {
          showBubble(t('sulk.ignored'), 1800, 'angry')
          showReaction('jolt', 380)
          return
        }
        const next = Math.min(4, anger + 1)
        showReaction('jolt', 380)
        cancelRef(sadTimerRef); setSadUntil(0)
        cancelRef(celebrateTimerRef); setCelebrateUntil(0)
        if (next >= 4) {
          setAnger(0)
          cancelRef(pokeResetRef)
          setSulkUntil(ts + SULK_MS)
          scheduleRef(sulkTimerRef, () => {
            setSulkUntil(0)
            showBubble(t('sulk.calm'), 2600, 'normal')
          }, SULK_MS)
          showBubble(t('poke.4'), 3600, 'angry')
          spawnParticles(['star', 'star'])
        } else {
          setAnger(next)
          showBubble(t(`poke.${next}`), 2200, 'poke')
          scheduleRef(pokeResetRef, () => setAnger(0), POKE_RESET_MS)
          if (next === 3) spawnParticles(['star', 'star', 'star'])
        }
      }

      function stopRhythmRuntime() {
        if (rhythmRafRef.current) { cancelAnimationFrame(rhythmRafRef.current); rhythmRafRef.current = 0 }
        const audio = rhythmAudioRef.current
        if (audio) {
          try { audio.pause(); audio.currentTime = 0; audio.removeAttribute('src'); audio.load?.() } catch (error) { /* ignore */ }
          rhythmAudioRef.current = null
        }
        rhythmRef.current = null
        clearRhythmNoteNodes()
      }

      function endPlay() {
        stopRhythmRuntime()
        setRhythmView(null)
        setRhythmStarting(false)
        setRhythmError('')
        setRhythmSettingsOpen(false)
        setPlayMode(false)
      }

      async function openRhythmWindow() {
        if (rhythmStarting) return
        setRhythmStarting(true)
        try {
          const response = await fetch(RHYTHM_WINDOW_URL, {
            method: 'POST', credentials: 'same-origin', cache: 'no-store',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              speed: clampRhythmSpeed(prefsRef.current.rhythmSpeed),
              offsetMs: clampRhythmOffset(prefsRef.current.rhythmOffsetMs),
            }),
          })
          let data = null
          try { data = await response.json() } catch (error) { /* handled below */ }
          if (!response.ok || !data || data.ok !== true) throw new Error('launch_failed')
          setRhythmStarting(false)
          showBubble(t('rhythm.windowOpened'), 3200, 'happy')
        } catch (error) {
          setRhythmStarting(false)
          showBubble(t('rhythm.err.window'), 3600, 'normal')
        }
      }

      function play() {
        if (rhythmRef.current) return
        if (sulkUntilRef.current > Date.now()) {
          showBubble(t('sulk.ignored'), 1800, 'angry')
          return
        }
        cancelRef(sadTimerRef); setSadUntil(0)
        cancelRef(celebrateTimerRef); setCelebrateUntil(0)
        setRhythmView(null)
        setRhythmError('')
        setRhythmStarting(false)
        showReaction('hop', 860)
        spawnParticles(['star', 'heart', 'star', 'star', 'heart'])
        void openRhythmWindow()
      }

      function rhythmHudSync(session) {
        if (!session || rhythmRef.current !== session) return
        if (rhythmScoreRef.current) rhythmScoreRef.current.textContent = formatRhythmScore(session.engine.score())
        if (rhythmComboRef.current) rhythmComboRef.current.textContent = String(session.engine.getCombo())
      }

      function rhythmFlash(kind, lane) {
        const el = rhythmJudgeRef.current
        const labels = { critical: 'CRITICAL PERFECT', perfect: 'PERFECT', far: 'FAR', lost: 'LOST' }
        if (el) {
          el.textContent = labels[kind] || ''
          el.dataset.kind = kind
          // WAAPI restarts the judgement text without getBoundingClientRect(),
          // which would force a synchronous layout of the whole DSH page.
          try { if (rhythmJudgeAnimRef.current) rhythmJudgeAnimRef.current.cancel() } catch (error) { /* ignore */ }
          if (el.animate) {
            rhythmJudgeAnimRef.current = el.animate([
              { opacity: 0, transform: 'translate(-50%, -50%) scale(.72) translateY(8px)' },
              { opacity: 1, transform: 'translate(-50%, -50%) scale(1.08) translateY(0)', offset: 0.18 },
              { opacity: 1, transform: 'translate(-50%, -50%) scale(1) translateY(0)', offset: 0.7 },
              { opacity: 0, transform: 'translate(-50%, -64%) scale(.98)' },
            ], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' })
          }
        }
        if (kind !== 'lost' && Number.isInteger(lane) && (kind === 'critical' || kind === 'perfect' || kind === 'far')) {
          spawnRhythmHitFx(kind, lane)
        }
      }

      function spawnRhythmHitFx(kind, lane) {
        const layer = rhythmFxLayerRef.current
        if (!layer) return
        const fx = document.createElement('div')
        fx.className = 'sp-rhythm-hitfx'
        fx.dataset.kind = kind
        fx.style.left = `${(RHYTHM_LANE_X[lane] * 100).toFixed(3)}%`
        fx.style.top = `${(RHYTHM_JUDGE_Y * 100 + 1.6).toFixed(3)}%`
        const ring = document.createElement('span')
        ring.className = 'sp-rhythm-hitfx-ring'
        fx.appendChild(ring)
        if (kind === 'critical' || kind === 'perfect') {
          const core = document.createElement('span')
          core.className = 'sp-rhythm-hitfx-core'
          fx.appendChild(core)
        }
        // One composited span carries the whole starfield (8 / 5 / 2 glints)
        // via static box-shadows; animating one transform instead of many nodes
        // keeps dense hit patterns cheap.
        const stars = document.createElement('span')
        stars.className = 'sp-rhythm-hitfx-stars'
        fx.appendChild(stars)
        layer.appendChild(fx)
        const lifetime = kind === 'critical' ? 680 : kind === 'perfect' ? 570 : 420
        setTimeout(() => { if (fx.isConnected) fx.remove() }, lifetime)
      }

      function removeRhythmNote(noteIndex) {
        const el = rhythmNoteRefs.current.get(noteIndex)
        if (!el) return
        rhythmNoteRefs.current.delete(noteIndex)
        try { el.remove() } catch (error) { /* already detached */ }
      }

      function clearRhythmNoteNodes() {
        for (const el of rhythmNoteRefs.current.values()) {
          try { el.remove() } catch (error) { /* already detached */ }
        }
        rhythmNoteRefs.current.clear()
        const fxLayer = rhythmFxLayerRef.current
        if (fxLayer && fxLayer.replaceChildren) fxLayer.replaceChildren()
      }

      function rhythmApplyLost(session, lost) {
        if (!lost || lost.length === 0) return
        for (const event of lost) removeRhythmNote(event.note.index)
        rhythmFlash('lost')
        rhythmHudSync(session)
      }

      function rhythmFrame(session) {
        if (rhythmRef.current !== session || session.status !== 'playing') { rhythmRafRef.current = 0; return }
        const audio = session.audio
        let rawTime = 0
        try { rawTime = Number(audio.currentTime) || 0 } catch (error) { rawTime = 0 }
        const now = rawTime - (session.timeOffset || 0)
        const judgeNow = now - (session.judgementDelay || 0)
        const lost = session.engine.advance(judgeNow)
        if (lost.length > 0) rhythmApplyLost(session, lost)
        const travel = (RHYTHM_JUDGE_Y - RHYTHM_START_Y) * (session.fieldHeight || 0)
        const fall = session.fallSeconds
        const layer = rhythmNotesLayerRef.current
        if (layer) {
          for (const note of session.engine.notes) {
            if (note.judgement) continue
            const dt = note.time - now
            if (dt > fall) break
            let el = rhythmNoteRefs.current.get(note.index)
            if (!el) {
              // Notes exist as clones only while they are visibly falling.
              // Hit/LOST removes the clone immediately to release memory.
              el = document.createElement('img')
              el.className = 'sp-rhythm-note'
              el.src = RHYTHM_TAP_URL
              el.alt = ''
              el.draggable = false
              el.decoding = 'async'
              el.setAttribute('aria-hidden', 'true')
              el.style.left = `${(RHYTHM_LANE_X[note.lane] * 100).toFixed(3)}%`
              el.style.transform = 'translate3d(-50%, -50%, 0)'
              layer.appendChild(el)
              rhythmNoteRefs.current.set(note.index, el)
            }
            const offset = -(dt / fall) * travel
            el.style.transform = `translate3d(-50%, -50%, 0) translate3d(0, ${offset.toFixed(1)}px, 0)`
          }
        }
        session.fpsFrames = (session.fpsFrames || 0) + 1
        const perfNow = performance.now()
        if (!session.fpsStart) session.fpsStart = perfNow
        const sampleMs = perfNow - session.fpsStart
        if (sampleMs >= 500) {
          const fps = Math.round(session.fpsFrames * 1000 / sampleMs)
          if (rhythmFpsRef.current) rhythmFpsRef.current.textContent = `${fps} FPS`
          session.fpsFrames = 0
          session.fpsStart = perfNow
        }
        const duration = Number(session.chart.durationSec) || 0
        const endThreshold = Math.max((session.lastNoteTime || 0) + 0.9, duration > 0 ? duration - 0.25 : 0)
        if (session.engine.getPending() === 0 && (audio.ended || now >= endThreshold)) {
          finishRhythm(session)
          return
        }
        rhythmRafRef.current = requestAnimationFrame(() => rhythmFrame(session))
      }

      function rhythmStartLoop(session) {
        if (rhythmRafRef.current) cancelAnimationFrame(rhythmRafRef.current)
        session.fpsFrames = 0
        session.fpsStart = 0
        rhythmRafRef.current = requestAnimationFrame(() => rhythmFrame(session))
      }

      function finishRhythm(session) {
        if (!session || session.finished || rhythmRef.current !== session) return
        session.finished = true
        session.status = 'result'
        if (rhythmRafRef.current) { cancelAnimationFrame(rhythmRafRef.current); rhythmRafRef.current = 0 }
        const result = session.engine.result()
        const id = session.track.id
        const previous = rhythmScoresRef.current[id]
        const isNewBest = !previous || result.score > previous.score
        if (isNewBest) {
          const next = { ...rhythmScoresRef.current, [id]: { score: result.score, rating: result.rating } }
          rhythmScoresRef.current = next
          setRhythmScores(next)
          saveRhythmScores(next)
        }
        session.result = { ...result, isNewBest, previousBest: previous ? previous.score : null }
        clearRhythmNoteNodes()
        rhythmHudSync(session)
        setRhythmView((prev) => (prev && prev.runId === session.runId ? { ...prev, status: 'result' } : prev))
      }

      function pauseRhythm() {
        const session = rhythmRef.current
        if (!session || session.status !== 'playing') return
        try {
          const now = (Number(session.audio.currentTime) || 0) - (session.timeOffset || 0)
          const lost = session.engine.advance(now - (session.judgementDelay || 0))
          if (lost.length > 0) rhythmApplyLost(session, lost)
          session.audio.pause()
        } catch (error) { /* ignore */ }
        session.status = 'paused'
        if (rhythmRafRef.current) { cancelAnimationFrame(rhythmRafRef.current); rhythmRafRef.current = 0 }
        rhythmHudSync(session)
        setRhythmView((prev) => (prev && prev.runId === session.runId ? { ...prev, status: 'paused' } : prev))
      }

      function resumeRhythm() {
        const session = rhythmRef.current
        if (!session || session.status !== 'paused') return
        session.status = 'playing'
        setRhythmView((prev) => (prev && prev.runId === session.runId ? { ...prev, status: 'playing' } : prev))
        let played = null
        try { played = session.audio.play() } catch (error) { played = null }
        rhythmStartLoop(session)
        if (played && typeof played.catch === 'function') {
          played.catch(() => {
            if (rhythmRef.current === session) {
              session.status = 'paused'
              if (rhythmRafRef.current) { cancelAnimationFrame(rhythmRafRef.current); rhythmRafRef.current = 0 }
              setRhythmView((prev) => (prev && prev.runId === session.runId ? { ...prev, status: 'paused' } : prev))
            }
          })
        }
      }

      function restartRhythm() {
        const session = rhythmRef.current
        if (!session || (session.status !== 'paused' && session.status !== 'result')) return
        if (rhythmRafRef.current) { cancelAnimationFrame(rhythmRafRef.current); rhythmRafRef.current = 0 }
        session.engine = createRhythmEngine(session.chart.notes)
        session.status = 'playing'
        session.finished = false
        session.result = null
        session.attempt = (session.attempt || 1) + 1
        clearRhythmNoteNodes()
        session.fpsFrames = 0
        session.fpsStart = 0
        if (rhythmFpsRef.current) rhythmFpsRef.current.textContent = '-- FPS'
        if (rhythmJudgeRef.current) {
          if (rhythmJudgeAnimRef.current) { try { rhythmJudgeAnimRef.current.cancel() } catch (error) { /* ignore */ } rhythmJudgeAnimRef.current = null }
          rhythmJudgeRef.current.textContent = ''
        }
        try { session.audio.pause() } catch (error) { /* ignore */ }
        try { session.audio.currentTime = 0 } catch (error) { /* ignore */ }
        rhythmHudSync(session)
        setRhythmView((prev) => (prev && prev.runId === session.runId ? { ...prev, status: 'playing', attempt: session.attempt } : prev))
        let played = null
        try { played = session.audio.play() } catch (error) { played = null }
        rhythmStartLoop(session)
        if (played && typeof played.catch === 'function') {
          played.catch(() => {
            if (rhythmRef.current === session) {
              session.status = 'paused'
              if (rhythmRafRef.current) { cancelAnimationFrame(rhythmRafRef.current); rhythmRafRef.current = 0 }
              setRhythmView((prev) => (prev && prev.runId === session.runId ? { ...prev, status: 'paused' } : prev))
            }
          })
        }
      }

      function exitRhythmToSelect() {
        stopRhythmRuntime()
        setRhythmView(null)
        setRhythmError('')
        loadLibrary()
      }

      function rhythmPressKey(code) {
        const lane = RHYTHM_KEY_CODES.indexOf(code)
        if (lane < 0) return false
        const session = rhythmRef.current
        if (!session || session.status !== 'playing') return true
        let now = 0
        try { now = (Number(session.audio.currentTime) || 0) - (session.timeOffset || 0) - (session.judgementDelay || 0) } catch (error) { return true }
        const outcome = session.engine.hit(lane, now)
        if (outcome.lost.length > 0) rhythmApplyLost(session, outcome.lost)
        if (outcome.event) {
          removeRhythmNote(outcome.event.note.index)
          rhythmFlash(outcome.event.kind, lane)
          rhythmHudSync(session)
        }
        const keyEl = rhythmKeyRefs.current[lane]
        if (keyEl) {
          keyEl.classList.add('is-active')
          setTimeout(() => { if (keyEl.isConnected) keyEl.classList.remove('is-active') }, 95)
        }
        return true
      }

      async function startRhythmGame() {
        if (rhythmStarting || rhythmView || rhythmRef.current) return
        const track = libraryTracks.find((item) => item.id === selectedSongId)
        if (!track) { setRhythmError(t('rhythm.err.noChart')); return }
        if (!track.chart) { setRhythmError(t('rhythm.err.noChart')); return }
        setRhythmStarting(true)
        setRhythmError('')
        setRhythmSettingsOpen(false)
        try {
          const response = await fetch(RHYTHM_WINDOW_URL, {
            method: 'POST', credentials: 'same-origin', cache: 'no-store',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              trackId: track.id,
              speed: clampRhythmSpeed(prefsRef.current.rhythmSpeed),
              offsetMs: clampRhythmOffset(prefsRef.current.rhythmOffsetMs),
            }),
          })
          let data = null
          try { data = await response.json() } catch (error) { /* handled below */ }
          if (!response.ok || !data || data.ok !== true) {
            setRhythmStarting(false)
            setRhythmError(t('rhythm.err.window'))
            return
          }
          setRhythmStarting(false)
          endPlay()
          showBubble(t('rhythm.windowOpened'), 3200, 'happy')
        } catch (error) {
          setRhythmStarting(false)
          setRhythmError(t('rhythm.err.window'))
        }
      }

      function clearFeedTimers() {
        if (feedRafRef.current) { cancelAnimationFrame(feedRafRef.current); feedRafRef.current = 0 }
        if (feedEatTimerRef.current) { clearTimeout(feedEatTimerRef.current); feedEatTimerRef.current = null }
        for (const timer of feedExtraTimersRef.current) clearTimeout(timer)
        feedExtraTimersRef.current.clear()
      }

      function stopFeedingSilently() {
        clearFeedTimers()
        setFeedStage(null)
        setFeedPointer(null)
        setFeedTreat(null)
        setFeedWalk(null)
        feedWasSulkingRef.current = false
      }

      function feedAfter(ms, fn) {
        const timer = setTimeout(() => { feedExtraTimersRef.current.delete(timer); fn() }, ms)
        feedExtraTimersRef.current.add(timer)
      }

      function startFeeding() {
        if (feedStage) return
        endPlay()
        clearFeedTimers()
        setMenu(null)
        cancelRef(pokeResetRef); setAnger(0)
        cancelRef(sadTimerRef); setSadUntil(0)
        cancelRef(celebrateTimerRef); setCelebrateUntil(0)
        cancelRef(reactionTimerRef); setReaction(null)
        feedWasSulkingRef.current = sulkUntilRef.current > Date.now()
        if (feedWasSulkingRef.current) clearSulk(false)
        const pointer = lastPointerRef.current || { x: Math.round(window.innerWidth / 2), y: Math.round(window.innerHeight / 2) }
        setFeedPointer(pointer)
        setFeedTreat(null)
        setFeedWalk(null)
        setFeedStage('placing')
        showBubble(t('feed.hint'), 5600, 'normal')
      }

      function cancelFeeding(announce) {
        if (feedStage !== 'placing' && feedStage !== 'moving') return
        clearFeedTimers()
        setFeedStage(null)
        setFeedPointer(null)
        setFeedTreat(null)
        setFeedWalk(null)
        if (announce) showBubble(t('feed.cancel'), 2800, 'normal')
      }

      function beginFeedEating() {
        setFeedStage('eating')
        setFeedTreat(null)
        spawnParticles(['heart', 'fish', 'star', 'heart', 'star'])
        feedAfter(360, () => spawnParticles(['heart', 'star', 'fish']))
        feedAfter(900, () => spawnParticles(['fish', 'heart', 'star']))
        feedEatTimerRef.current = setTimeout(() => {
          feedEatTimerRef.current = null
          setFeedStage(null)
          const wasSulking = feedWasSulkingRef.current
          feedWasSulkingRef.current = false
          spawnParticles(['heart', 'star', 'heart', 'star', 'fish', 'star'])
          showBubble(wasSulking ? t('feed.forgiven') : pickLine(t, 'feed', 2), wasSulking ? 3800 : 3300, 'happy')
        }, FEED_EAT_MS)
      }

      function placeFeedTreat(x, y) {
        if (feedStage !== 'placing') return
        clearFeedTimers()
        const px = clamp(x, 0, window.innerWidth)
        const py = clamp(y, 0, window.innerHeight)
        setFeedPointer(null)
        setFeedTreat({ x: px, y: py })
        setFeedStage('moving')
        showBubble(t('feed.seen'), 1700, 'happy')
        const geom = geometryRef.current
        const startLeft = SIDE_PAD + prefs.xPct * geom.freeW
        const startTop = TOP_PAD + prefs.yPct * geom.freeH
        // Running is drawn side-on and only the horizontal axis chooses the
        // facing. If the treat lines up exactly with her current x, pick a
        // left- or right-facing run at random instead of biasing one way.
        const currentAnchorX = startLeft + geom.width * FEED_HUG_ANCHOR_X
        const runDir = chooseFeedRunDir(px, currentAnchorX)
        setFeedRunDir(runDir)
        const destLeft = clamp(px - geom.width * FEED_HUG_ANCHOR_X, SIDE_PAD, SIDE_PAD + geom.freeW)
        const destTop = clamp(py - geom.height * FEED_HUG_ANCHOR_Y, TOP_PAD, TOP_PAD + geom.freeH)
        const dx = destLeft - startLeft
        const dy = destTop - startTop
        const distance = Math.hypot(dx, dy)
        const duration = distance < 2 ? 140 : clamp(Math.round(520 + distance * 1.55), 620, 1750)
        // A curved (quadratic Bézier) path that always bulges upward a little,
        // so she trots over in an arc instead of sliding in a straight line.
        let controlX = (startLeft + destLeft) / 2
        let controlY = (startTop + destTop) / 2
        if (distance >= 2) {
          let pxv = -dy / distance
          let pyv = dx / distance
          if (pyv > 0) { pxv = -pxv; pyv = -pyv }
          const arc = clamp(distance * 0.28, 26, 120)
          controlX += pxv * arc
          controlY += pyv * arc
        }
        const startedAt = performance.now()
        const tick = (now) => {
          const u = clamp((now - startedAt) / duration, 0, 1)
          const eased = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2
          const b0 = (1 - eased) * (1 - eased)
          const b1 = 2 * (1 - eased) * eased
          const b2 = eased * eased
          const pxNow = b0 * startLeft + b1 * controlX + b2 * destLeft
          const pyNow = b0 * startTop + b1 * controlY + b2 * destTop
          setFeedWalk({ dx: pxNow - startLeft, dy: pyNow - startTop })
          if (u < 1) {
            feedRafRef.current = requestAnimationFrame(tick)
            return
          }
          feedRafRef.current = 0
          setFeedWalk(null)
          setPrefs((prev) => ({
            ...prev,
            xPct: geom.freeW > 0 ? clamp((destLeft - SIDE_PAD) / geom.freeW, 0, 1) : 0,
            yPct: geom.freeH > 0 ? clamp((destTop - TOP_PAD) / geom.freeH, 0, 1) : 0,
          }))
          beginFeedEating()
        }
        feedRafRef.current = requestAnimationFrame(tick)
      }

      function hidePet() {
        if (nookReturning) return
        endPlay()
        stopFeedingSilently()
        dragRef.current = null
        setDragging(false)
        setDragTilt(0)
        setReaction(null)
        setMenu(null)
        setNookMenu(null)
        setChatOpen(false)
        setLibraryOpen(false)
        cancelRef(bubbleTimerRef)
        setBubble(null)
        const geom = geometryRef.current
        const nook = nookGeometryRef.current
        const px = nook.left + nook.width / 2
        const py = nook.top + nook.height / 2
        const startLeft = SIDE_PAD + prefs.xPct * geom.freeW
        const startTop = TOP_PAD + prefs.yPct * geom.freeH
        const currentAnchorX = startLeft + geom.width * FEED_HUG_ANCHOR_X
        const runDir = chooseFeedRunDir(px, currentAnchorX)
        setNookRunDir(runDir)
        const destLeft = clamp(px - geom.width * FEED_HUG_ANCHOR_X, SIDE_PAD, SIDE_PAD + geom.freeW)
        const destTop = clamp(py - geom.height * FEED_HUG_ANCHOR_Y, TOP_PAD, TOP_PAD + geom.freeH)
        const dx = destLeft - startLeft
        const dy = destTop - startTop
        const distance = Math.hypot(dx, dy)
        const duration = distance < 2 ? 140 : clamp(Math.round(520 + distance * 1.55), 620, 1750)
        let controlX = (startLeft + destLeft) / 2
        let controlY = (startTop + destTop) / 2
        if (distance >= 2) {
          let pxv = -dy / distance
          let pyv = dx / distance
          if (pyv > 0) { pxv = -pxv; pyv = -pyv }
          const arc = clamp(distance * 0.28, 26, 120)
          controlX += pxv * arc
          controlY += pyv * arc
        }
        if (nookRafRef.current) cancelAnimationFrame(nookRafRef.current)
        setNookReturning(true)
        const startedAt = performance.now()
        const tick = (now) => {
          const u = clamp((now - startedAt) / duration, 0, 1)
          const eased = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2
          const b0 = (1 - eased) * (1 - eased)
          const b1 = 2 * (1 - eased) * eased
          const b2 = eased * eased
          const pxNow = b0 * startLeft + b1 * controlX + b2 * destLeft
          const pyNow = b0 * startTop + b1 * controlY + b2 * destTop
          setNookWalk({ dx: pxNow - startLeft, dy: pyNow - startTop })
          if (u < 1) {
            nookRafRef.current = requestAnimationFrame(tick)
            return
          }
          nookRafRef.current = 0
          setNookWalk(null)
          setNookReturning(false)
          // She dives into the nook from where she was; recalling her later still
          // uses her previous resting spot, leaving the nook visible beside her.
          setPrefs((prev) => ({ ...prev, collapsed: true }))
          requestAnimationFrame(() => { if (restoreRef.current) restoreRef.current.focus() })
        }
        nookRafRef.current = requestAnimationFrame(tick)
      }

      function restorePet() {
        setPrefs((prev) => ({ ...prev, collapsed: false }))
        setNookMenu(null)
        showReaction('nod', 1150)
        showBubble(t('back'), 2600, 'happy')
        spawnParticles(['star', 'star'])
        requestAnimationFrame(() => { if (rigRef.current) rigRef.current.focus() })
      }

      function goHome() {
        setPrefs((prev) => ({ ...prev, xPct: 1, yPct: 1 }))
        setDragTilt(0)
        showReaction('hop', 860)
        showBubble(t('home'), 2400, 'happy')
      }

      function resetPet() {
        stopFeedingSilently()
        cancelRef(pokeResetRef); setAnger(0)
        cancelRef(sulkTimerRef); setSulkUntil(0)
        cancelRef(celebrateTimerRef); setCelebrateUntil(0)
        cancelRef(sadTimerRef); setSadUntil(0)
        setDragTilt(0)
        setPrefs((prev) => ({ ...defaultPrefs(), greeted: prev.greeted }))
        showReaction('pat', 620)
        showBubble(t('reset'), 2600, 'happy')
        spawnParticles(['star', 'star', 'heart'])
      }

      function nextChatId() {
        chatMessageSeqRef.current += 1
        return `chat-${Date.now().toString(36)}-${chatMessageSeqRef.current}`
      }

      function openChat() {
        const vw = window.innerWidth
        const vh = window.innerHeight
        const cw = Math.min(340, vw - 24)
        const ch = Math.min(464, vh - 24)
        const geom = geometryRef.current
        let x = geom.left + geom.width + 14
        if (x + cw > vw - 12) x = geom.left - cw - 14
        x = clamp(x, 12, Math.max(12, vw - cw - 12))
        const y = clamp(geom.top + geom.height - ch, 12, Math.max(12, vh - ch - 12))
        setChatPos({ x, y })
        setMenu(null)
        setNookMenu(null)
        setLibraryOpen(false)
        if (apiInfo.loaded) setApiSetup(!apiInfo.configured)
        setChatOpen(true)
      }

      async function refreshRhythmScoresFromHost() {
        try {
          const response = await fetch(RHYTHM_SCORES_URL, { credentials: 'same-origin', cache: 'no-store' })
          if (!response.ok) return
          let data = null
          try { data = await response.json() } catch (error) { /* handled below */ }
          if (!data || data.ok !== true || !data.scores || typeof data.scores !== 'object') return
          const current = rhythmScoresRef.current || {}
          const next = { ...current }
          let changed = false
          for (const [id, record] of Object.entries(data.scores)) {
            if (!record || typeof record !== 'object') continue
            const score = Math.round(Number(record.score))
            if (!Number.isFinite(score) || score < 0) continue
            const previous = next[id]
            if (!previous || score > previous.score) {
              next[id] = { score, rating: String(record.rating || 'D') }
              changed = true
            }
          }
          if (changed) {
            rhythmScoresRef.current = next
            setRhythmScores(next)
            saveRhythmScores(next)
          }
        } catch (error) { /* best-effort local score sync */ }
      }

      // Music-library playback. The native <audio> element is always mounted
      // and only ever reads this plugin's own localhost music route, so no
      // user file leaves the computer. Each selected file is fetched into a
      // same-origin Blob and played through an object URL: several ordinary
      // MP3s report an empty seekable range as progressive bridge media, while
      // Blob media is fully seekable for every imported track and format.
      function libraryTrackArtworkUrl(trackId) {
        return `${MUSIC_LIBRARY_URL}/${encodeURIComponent(trackId)}/cover?v=${libraryArtworkVersion}`
      }

      function releaseLibraryAudioBlob() {
        const url = libraryAudioBlobUrlRef.current
        libraryAudioBlobUrlRef.current = ''
        if (!url) return
        try { URL.revokeObjectURL(url) } catch (error) { /* ignore */ }
      }

      function cancelPendingLibraryAudioLoad() {
        const pending = libraryAudioLoadRef.current
        if (!pending) return false
        libraryAudioLoadRef.current = null
        try { pending.controller.abort() } catch (error) { /* ignore */ }
        return true
      }

      function pauseLibraryPlayback() {
        stopLibraryRangeDrag()
        librarySeekPendingRef.current = null
        const audio = libraryAudioRef.current
        if (cancelPendingLibraryAudioLoad()) {
          if (audio) {
            try { audio.pause(); audio.removeAttribute('src'); audio.load?.() } catch (error) { /* ignore */ }
          }
          releaseLibraryAudioBlob()
          libraryAudioSourceIdRef.current = null
          setLibraryPlayerPosition(0)
          setLibraryPlayerDuration(0)
        }
        if (audio && !audio.paused) { try { audio.pause() } catch (error) { /* ignore */ } }
        setLibraryPlayerPlaying(false)
        setLibraryPlayerLoading(false)
      }

      function stopLibraryPlayback(clearTrack = false) {
        stopLibraryRangeDrag()
        cancelPendingLibraryAudioLoad()
        librarySeekPendingRef.current = null
        const audio = libraryAudioRef.current
        if (audio) {
          try { audio.pause() } catch (error) { /* ignore */ }
          if (clearTrack) {
            try { audio.removeAttribute('src'); audio.load?.() } catch (error) { /* ignore */ }
            releaseLibraryAudioBlob()
          }
        }
        setLibraryPlayerPlaying(false)
        setLibraryPlayerLoading(false)
        setLibraryPlayerPosition(0)
        setLibraryPlayerDuration(0)
        setLibraryPlayerError('')
        if (clearTrack) {
          libraryPlayerTrackIdRef.current = null
          libraryAudioSourceIdRef.current = null
          setLibraryPlayerTrackId(null)
          libraryShuffleBagRef.current = []
          libraryPlayerHistoryRef.current = []
        }
      }

      function applyLibraryTracks(nextTracks) {
        const safeTracks = Array.isArray(nextTracks) ? nextTracks : []
        libraryTracksRef.current = safeTracks
        setLibraryTracks(safeTracks)
        setLibraryArtworkVersion((value) => value + 1)
        const previousId = libraryPlayerTrackIdRef.current
        const stillThere = Boolean(previousId && safeTracks.some((track) => track.id === previousId))
        if (previousId && !stillThere) stopLibraryPlayback(true)
        const nextId = stillThere ? previousId : (safeTracks[0] ? safeTracks[0].id : null)
        if (nextId !== libraryPlayerTrackIdRef.current) {
          libraryPlayerTrackIdRef.current = nextId
          setLibraryPlayerTrackId(nextId)
        }
        if (!stillThere && nextId) {
          setLibraryPlayerPosition(0)
          setLibraryPlayerDuration(0)
          setLibraryPlayerLoading(false)
          setLibraryPlayerError('')
          setLibraryCoverFailedId(null)
        }
        const stillExists = (id) => safeTracks.some((track) => track.id === id)
        libraryShuffleBagRef.current = libraryShuffleBagRef.current.filter(stillExists)
        libraryPlayerHistoryRef.current = libraryPlayerHistoryRef.current.filter(stillExists)
      }

      function reportLibraryPlayFailure(error) {
        if (error && error.name === 'AbortError') return
        if (!libraryPlayerTrackIdRef.current) return
        setLibraryPlayerPlaying(false)
        setLibraryPlayerLoading(false)
        setLibraryPlayerError(t('library.player.err.play'))
      }

      function playLibraryAudio() {
        stopLibraryRangeDrag()
        librarySeekPendingRef.current = null
        const audio = libraryAudioRef.current
        if (!audio || !libraryPlayerTrackIdRef.current) return
        audio.volume = libraryVolumeRef.current
        let played = null
        try { played = audio.play() } catch (error) { reportLibraryPlayFailure(error); return }
        if (played && typeof played.catch === 'function') played.catch(reportLibraryPlayFailure)
      }

      function startLibraryTrackById(trackId, options = {}) {
        const tracks = libraryTracksRef.current
        const track = tracks.find((item) => item.id === trackId)
        const audio = libraryAudioRef.current
        if (!track || !audio) return false
        const previousId = libraryPlayerTrackIdRef.current
        if (previousId && previousId !== trackId && options.remember !== false) {
          libraryPlayerHistoryRef.current.push(previousId)
          if (libraryPlayerHistoryRef.current.length > 60) libraryPlayerHistoryRef.current.shift()
        }
        const needsSource = libraryAudioSourceIdRef.current !== trackId || !libraryAudioBlobUrlRef.current || Boolean(libraryAudioLoadRef.current)
        if (needsSource) {
          stopLibraryRangeDrag()
          cancelPendingLibraryAudioLoad()
          librarySeekPendingRef.current = null
          libraryAudioSourceIdRef.current = trackId
          if (previousId !== trackId) {
            libraryPlayerTrackIdRef.current = trackId
            setLibraryPlayerTrackId(trackId)
          }
          setLibraryPlayerPosition(0)
          setLibraryPlayerDuration(0)
          setLibraryPlayerLoading(true)
          setLibraryPlayerError('')
          setLibraryCoverFailedId(null)
          try { audio.pause() } catch (error) { /* ignore */ }
          // Chromium's progressive media loader reports an empty seekable
          // range for several ordinary MP3s served by the DSH localhost
          // bridge. Setting currentTime then silently snaps back to zero.
          // Read our own localhost route completely into a same-origin Blob
          // and play that local object URL instead: Blob media is fully
          // seekable for every imported format, not just one song/codec.
          const controller = new AbortController()
          const pending = { trackId, controller }
          libraryAudioLoadRef.current = pending
          fetch(`${MUSIC_LIBRARY_URL}/${encodeURIComponent(trackId)}`, {
            method: 'GET', credentials: 'same-origin', cache: 'no-store', signal: controller.signal,
          }).then(async (response) => {
            if (!response.ok) throw new Error('library_audio_fetch_failed')
            const blob = await response.blob()
            if (libraryAudioLoadRef.current !== pending || libraryPlayerTrackIdRef.current !== trackId) return
            libraryAudioLoadRef.current = null
            const blobUrl = URL.createObjectURL(blob)
            const previousBlobUrl = libraryAudioBlobUrlRef.current
            libraryAudioBlobUrlRef.current = blobUrl
            audio.src = blobUrl
            try { audio.load() } catch (error) { /* play() reports actual failures */ }
            if (previousBlobUrl) { try { URL.revokeObjectURL(previousBlobUrl) } catch (error) { /* ignore */ } }
            playLibraryAudio()
          }).catch((error) => {
            if (libraryAudioLoadRef.current === pending) libraryAudioLoadRef.current = null
            if (error && error.name === 'AbortError') return
            if (libraryPlayerTrackIdRef.current !== trackId) return
            libraryAudioSourceIdRef.current = null
            reportLibraryPlayFailure(error)
          })
          return true
        }
        if (previousId !== trackId) {
          libraryPlayerTrackIdRef.current = trackId
          setLibraryPlayerTrackId(trackId)
        }
        if (!needsSource && audio.ended) {
          librarySeekPendingRef.current = null
          try { audio.currentTime = 0 } catch (error) { /* ignore */ }
          setLibraryPlayerPosition(0)
        }
        playLibraryAudio()
        return true
      }

      function pickShuffleLibraryTrackId() {
        const tracks = libraryTracksRef.current
        if (!tracks.length) return null
        const currentId = libraryPlayerTrackIdRef.current
        const exists = (id) => tracks.some((track) => track.id === id)
        let bag = libraryShuffleBagRef.current.filter(exists)
        if (!bag.length) {
          bag = tracks.map((track) => track.id).filter((id) => id !== currentId)
          for (let index = bag.length - 1; index > 0; index -= 1) {
            const other = Math.floor(Math.random() * (index + 1))
            const swap = bag[index]; bag[index] = bag[other]; bag[other] = swap
          }
          if (!bag.length && currentId) bag = [currentId] // single-track library: shuffle still repeats it
        }
        const nextId = bag.shift() || null
        libraryShuffleBagRef.current = bag
        return nextId
      }

      function adjacentLibraryTrackId(direction) {
        const tracks = libraryTracksRef.current
        if (!tracks.length) return null
        const currentId = libraryPlayerTrackIdRef.current
        const currentIndex = tracks.findIndex((track) => track.id === currentId)
        if (libraryPlayerModeRef.current === 'shuffle') {
          if (direction === 'previous') {
            while (libraryPlayerHistoryRef.current.length) {
              const previousId = libraryPlayerHistoryRef.current.pop()
              if (tracks.some((track) => track.id === previousId)) return previousId
            }
          }
          return pickShuffleLibraryTrackId()
        }
        const offset = direction === 'previous' ? -1 : 1
        const nextIndex = currentIndex < 0
          ? (direction === 'previous' ? tracks.length - 1 : 0)
          : (currentIndex + offset + tracks.length) % tracks.length
        return tracks[nextIndex].id
      }

      function playPreviousLibraryTrack() {
        const previousId = adjacentLibraryTrackId('previous')
        if (previousId) startLibraryTrackById(previousId, { remember: false })
      }

      function playNextLibraryTrack() {
        const nextId = adjacentLibraryTrackId('next')
        if (nextId) startLibraryTrackById(nextId)
      }

      function handleLibraryTrackClick(trackId) {
        const audio = libraryAudioRef.current
        if (libraryPlayerTrackIdRef.current === trackId && audio && !audio.paused) {
          pauseLibraryPlayback()
          return
        }
        startLibraryTrackById(trackId)
      }

      function toggleLibraryPlayback() {
        const audio = libraryAudioRef.current
        if (audio && !audio.paused) {
          pauseLibraryPlayback()
          return
        }
        const trackId = libraryPlayerTrackIdRef.current || (libraryTracksRef.current[0] && libraryTracksRef.current[0].id)
        if (trackId) startLibraryTrackById(trackId)
      }

      function handleLibraryAudioEnded() {
        const audio = libraryAudioRef.current
        const trackId = libraryPlayerTrackIdRef.current
        librarySeekPendingRef.current = null
        setLibraryPlayerPlaying(false)
        setLibraryPlayerLoading(false)
        if (!trackId || !audio) return
        const duration = Number(audio.duration)
        if (Number.isFinite(duration) && duration > 0) setLibraryPlayerPosition(duration)
        if (libraryPlayerModeRef.current === 'single-loop') {
          try { audio.currentTime = 0 } catch (error) { /* ignore */ }
          setLibraryPlayerPosition(0)
          playLibraryAudio()
          return
        }
        const nextId = adjacentLibraryTrackId('next')
        if (nextId) startLibraryTrackById(nextId)
      }

      function seekLibraryPlayback(rawPosition) {
        const audio = libraryAudioRef.current
        if (!audio) return
        const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : libraryPlayerDuration
        if (!Number.isFinite(duration) || duration <= 0) return
        const nextPosition = clamp(Number(rawPosition) || 0, 0, duration)
        // While the media element seeks it can emit a stale timeupdate with
        // the pre-seek time. Hold the dragged presentation until seeked/audio
        // catches up, otherwise the thumb snaps back under the pointer.
        librarySeekPendingRef.current = { position: nextPosition, until: Date.now() + 900 }
        try { audio.currentTime = nextPosition } catch (error) { /* ignore */ }
        setLibraryPlayerPosition(nextPosition)
      }

      // The native range stays underneath for keyboard/AT, but mouse/touch
      // dragging uses our own hit surface and native window listeners. This
      // does not depend on pointer capture, event.buttons, or the controlled
      // range's internal drag handling inside the Electron/DSH overlay.
      function stopLibraryRangeDrag() {
        const active = libraryRangeDragRef.current
        if (!active) return
        libraryRangeDragRef.current = null
        try { active.cleanup() } catch (error) { /* ignore */ }
      }

      function beginLibraryRangeDrag(event, kind) {
        if (event.button !== undefined && event.button !== 0) return
        if (kind === 'seek' && !(libraryPlayerDuration > 0)) return
        if (event.preventDefault) event.preventDefault()
        if (event.stopPropagation) event.stopPropagation()
        const rect = event.currentTarget.getBoundingClientRect()
        if (!rect.width) return
        stopLibraryRangeDrag()
        let lastX = Number.NaN
        const applyAt = (clientX) => {
          const x = Number(clientX)
          if (!Number.isFinite(x) || x === lastX) return
          lastX = x
          const ratio = clamp((x - rect.left) / rect.width, 0, 1)
          if (kind === 'seek') seekLibraryPlayback(ratio * libraryPlayerDuration)
          else updateLibraryVolume(ratio)
        }
        const onMove = (moveEvent) => {
          if (moveEvent.cancelable) moveEvent.preventDefault()
          applyAt(moveEvent.clientX)
        }
        const onEnd = () => stopLibraryRangeDrag()
        // Register every move/end listener before the initial seek/state
        // update. A native state flush during the first update must never be
        // able to strand the rest of the drag.
        window.addEventListener('pointermove', onMove, { capture: true, passive: false })
        window.addEventListener('mousemove', onMove, { capture: true, passive: false })
        window.addEventListener('pointerup', onEnd, true)
        window.addEventListener('mouseup', onEnd, true)
        window.addEventListener('pointercancel', onEnd, true)
        window.addEventListener('blur', onEnd)
        libraryRangeDragRef.current = {
          kind, applyAt,
          cleanup: () => {
            window.removeEventListener('pointermove', onMove, true)
            window.removeEventListener('mousemove', onMove, true)
            window.removeEventListener('pointerup', onEnd, true)
            window.removeEventListener('mouseup', onEnd, true)
            window.removeEventListener('pointercancel', onEnd, true)
            window.removeEventListener('blur', onEnd)
          },
        }
        applyAt(event.clientX)
      }

      function continueLibraryRangeDrag(event, kind) {
        const active = libraryRangeDragRef.current
        if (!active || active.kind !== kind) return
        if (event.cancelable) event.preventDefault()
        active.applyAt(event.clientX)
      }

      const librarySeekPointerProps = {
        onPointerDown: (event) => beginLibraryRangeDrag(event, 'seek'),
        onMouseDown: (event) => beginLibraryRangeDrag(event, 'seek'),
        onPointerMove: (event) => continueLibraryRangeDrag(event, 'seek'),
        onMouseMove: (event) => continueLibraryRangeDrag(event, 'seek'),
      }
      const libraryVolumePointerProps = {
        onPointerDown: (event) => beginLibraryRangeDrag(event, 'volume'),
        onMouseDown: (event) => beginLibraryRangeDrag(event, 'volume'),
        onPointerMove: (event) => continueLibraryRangeDrag(event, 'volume'),
        onMouseMove: (event) => continueLibraryRangeDrag(event, 'volume'),
      }

      function chooseLibraryPlaybackMode(mode) {
        if (!LIBRARY_PLAYER_MODES.includes(mode)) return
        libraryPlayerModeRef.current = mode
        setLibraryPlayerMode(mode)
        libraryShuffleBagRef.current = []
        libraryPlayerHistoryRef.current = []
        saveLibraryPlayerSettings({ mode, volume: libraryVolumeRef.current })
      }

      function updateLibraryVolume(rawVolume) {
        const volume = clamp(Number(rawVolume) || 0, 0, 1)
        libraryVolumeRef.current = volume
        setLibraryVolume(volume)
        if (libraryAudioRef.current) libraryAudioRef.current.volume = volume
        saveLibraryPlayerSettings({ mode: libraryPlayerModeRef.current, volume })
      }

      function handleLibraryAudioError() {
        if (!libraryPlayerTrackIdRef.current || libraryAudioSourceIdRef.current !== libraryPlayerTrackIdRef.current) return
        setLibraryPlayerPlaying(false)
        setLibraryPlayerLoading(false)
        setLibraryPlayerError(t('library.player.err.play'))
      }

      async function loadLibrary() {
        setLibraryLoading(true)
        setLibraryError('')
        try {
          const response = await fetch(MUSIC_LIBRARY_URL, { credentials: 'same-origin', cache: 'no-store' })
          let data = null
          try { data = await response.json() } catch (error) { /* handled below */ }
          if (!response.ok || !data || data.ok !== true || !Array.isArray(data.tracks)) throw new Error('library_unavailable')
          applyLibraryTracks(data.tracks)
          setLibraryDirectory(typeof data.directory === 'string' ? data.directory : '')
          setLibraryLoaded(true)
          setSelectedSongId((prev) => {
            if (prev && data.tracks.some((track) => track.id === prev)) return prev
            const withChart = data.tracks.find((track) => track.chart)
            return withChart ? withChart.id : (data.tracks[0] ? data.tracks[0].id : null)
          })
        } catch (error) {
          setLibraryError(t('library.err.load'))
        } finally {
          setLibraryLoading(false)
        }
      }

      function openLibrary() {
        const vw = window.innerWidth
        const vh = window.innerHeight
        const cw = Math.min(LIBRARY_PANEL_WIDTH, vw - 24)
        const ch = Math.min(LIBRARY_PANEL_HEIGHT, vh - 24)
        const geom = geometryRef.current
        let x = geom.left + geom.width + 14
        if (x + cw > vw - 12) x = geom.left - cw - 14
        x = clamp(x, 12, Math.max(12, vw - cw - 12))
        const y = clamp(geom.top + geom.height - ch, 12, Math.max(12, vh - ch - 12))
        setChatPos({ x, y })
        setMenu(null)
        setNookMenu(null)
        setChatOpen(false)
        setLibraryError('')
        setLibraryNotice('')
        setLibraryProgress('')
        setLibraryOpen(true)
        loadLibrary()
      }

      function closeLibrary() {
        setLibraryOpen(false)
        if (rigRef.current) rigRef.current.focus()
      }

      function openLibraryEditor(track) {
        if (!track) return
        const fallbackTitle = String(track.name || '').replace(/\.[^.]+$/, '')
        setLibraryEditorTitle(String(track.title || fallbackTitle || ''))
        setLibraryEditorArtist(String(track.artist || ''))
        setLibraryEditorArtwork('')
        setLibraryEditorArtworkName('')
        setLibraryEditorError('')
        setLibraryEditorBusy(false)
        setLibraryEditorOpen(true)
        requestAnimationFrame(() => {
          if (libraryEditorTitleRef.current) {
            try { libraryEditorTitleRef.current.focus({ preventScroll: true }) } catch (error) { libraryEditorTitleRef.current.focus() }
          }
        })
      }

      function closeLibraryEditor() {
        setLibraryEditorOpen(false)
        setLibraryEditorError('')
        setLibraryEditorArtwork('')
        setLibraryEditorArtworkName('')
      }

      async function handleLibraryArtworkFile(event) {
        const input = event.currentTarget
        const file = input.files && input.files[0]
        input.value = ''
        if (!file) return
        setLibraryEditorError('')
        setLibraryEditorBusy(true)
        try {
          const dataUrl = await prepareLibraryArtworkFile(file)
          setLibraryEditorArtwork(dataUrl)
          setLibraryEditorArtworkName(String(file.name || ''))
        } catch (error) {
          const code = error && error.code
          const key = code === 'too_large' ? 'library.edit.err.imageTooLarge'
            : code === 'unsupported_artwork' || code === 'empty_artwork' ? 'library.edit.err.imageType'
              : 'library.edit.err.imageRead'
          setLibraryEditorError(t(key))
        } finally {
          setLibraryEditorBusy(false)
        }
      }

      async function saveLibraryMetadata(event) {
        if (event && event.preventDefault) event.preventDefault()
        const id = libraryPlayerTrackIdRef.current
        if (!id || libraryEditorBusy) return
        const title = libraryEditorTitle.trim()
        const artist = libraryEditorArtist.trim()
        if (!title) { setLibraryEditorError(t('library.edit.err.title')); return }
        if (!artist) { setLibraryEditorError(t('library.edit.err.artist')); return }
        setLibraryEditorBusy(true)
        setLibraryEditorError('')
        try {
          const payload = { title, artist }
          if (libraryEditorArtwork) payload.jacket = libraryEditorArtwork
          const response = await fetch(`${MUSIC_LIBRARY_URL}/${encodeURIComponent(id)}/metadata`, {
            method: 'PATCH', credentials: 'same-origin', cache: 'no-store',
            headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload),
          })
          let data = null
          try { data = await response.json() } catch (error) { data = null }
          if (!response.ok || !data || data.ok !== true) {
            const code = data && typeof data.code === 'string' ? data.code : 'generic'
            const key = code === 'missing_title' ? 'library.edit.err.title'
              : code === 'missing_artist' ? 'library.edit.err.artist'
                : code === 'bad_jacket' ? 'library.edit.err.imageType'
                  : code === 'too_large' ? 'library.edit.err.imageTooLarge'
                    : code === 'not_found' || code === 'unknown_track' ? 'library.err.notFound'
                      : 'library.edit.err.save'
            setLibraryEditorError(t(key))
            return
          }
          if (Array.isArray(data.tracks)) applyLibraryTracks(data.tracks)
          setLibraryCoverFailedId(null)
          setLibraryError('')
          setLibraryEditorOpen(false)
          setLibraryEditorArtwork('')
          setLibraryEditorArtworkName('')
          setLibraryNotice(t('library.edit.saved'))
        } catch (error) {
          setLibraryEditorError(t('library.err.network'))
        } finally {
          setLibraryEditorBusy(false)
        }
      }

      async function handleLibraryFiles(event) {
        const input = event.currentTarget
        const files = Array.from(input.files || [])
        input.value = ''
        if (files.length === 0 || libraryBusy) return
        setLibraryBusy(true)
        setLibraryError('')
        setLibraryNotice('')
        let imported = 0
        const failures = []
        try {
          for (let index = 0; index < files.length; index += 1) {
            const file = files[index]
            setLibraryProgress(`${index + 1} / ${files.length} · ${file.name}`)
            let response = null
            let data = null
            try {
              response = await fetch(`${MUSIC_LIBRARY_URL}/import?name=${encodeURIComponent(file.name)}`, {
                method: 'POST', credentials: 'same-origin', cache: 'no-store',
                headers: { 'content-type': file.type || 'application/octet-stream' }, body: file,
              })
              try { data = await response.json() } catch (error) { data = null }
            } catch (error) {
              failures.push(`${file.name} · ${t('library.err.network')}`)
              continue
            }
            if (response.ok && data && data.ok === true && data.track) {
              imported += 1
              if (Array.isArray(data.tracks)) applyLibraryTracks(data.tracks)
              if (typeof data.directory === 'string') setLibraryDirectory(data.directory)
              setLibraryLoaded(true)
            } else {
              const code = data && typeof data.code === 'string' ? data.code : 'generic'
              failures.push(`${file.name} · ${t(MUSIC_LIBRARY_ERROR_KEYS[code] || 'library.err.generic')}`)
            }
          }
          if (imported > 0) setLibraryNotice(t('library.importedOk'))
          if (failures.length > 0) setLibraryError(failures.join('\n'))
        } finally {
          setLibraryBusy(false)
          setLibraryProgress('')
        }
      }

      async function handleLibraryRemove(track) {
        if (libraryBusy) return
        const confirmed = typeof window.confirm === 'function'
          ? window.confirm(`${t('library.removeConfirm')}\n\n${track.name}`)
          : true
        if (!confirmed) return
        setLibraryBusy(true)
        setLibraryError('')
        setLibraryNotice('')
        try {
          const response = await fetch(`${MUSIC_LIBRARY_URL}/${encodeURIComponent(track.id)}`, {
            method: 'DELETE', credentials: 'same-origin', cache: 'no-store',
          })
          let data = null
          try { data = await response.json() } catch (error) { /* handled below */ }
          if (!response.ok || !data || data.ok !== true) {
            const code = data && typeof data.code === 'string' ? data.code : 'generic'
            setLibraryError(t(MUSIC_LIBRARY_ERROR_KEYS[code] || 'library.err.generic'))
            return
          }
          if (Array.isArray(data.tracks)) applyLibraryTracks(data.tracks)
          setLibraryNotice(t('library.removedOk'))
        } catch (error) {
          setLibraryError(t('library.err.network'))
        } finally {
          setLibraryBusy(false)
        }
      }

      function openApiSettings() {
        setApiForm({ apiKey: '', baseUrl: apiInfo.baseUrl || DEFAULT_API_BASE, model: apiInfo.model || DEFAULT_API_MODEL, protocol: apiInfo.protocol || 'auto' })
        setShowApiKey(false)
        setChatError(null)
        setApiSetup(true)
      }

      async function saveApiSettings(event) {
        if (event && event.preventDefault) event.preventDefault()
        if (apiSaving) return
        const apiKey = apiForm.apiKey.trim()
        const baseUrl = apiForm.baseUrl.trim()
        const model = apiForm.model.trim()
        const protocol = apiForm.protocol === 'gemini' || apiForm.protocol === 'openai' ? apiForm.protocol : 'auto'
        if ((!apiKey && !apiInfo.hasKey) || !baseUrl || !model) {
          setChatError({ key: 'chat.err.invalidConfig' })
          return
        }
        if (!isValidApiBaseUrl(baseUrl)) {
          setChatError({ key: 'chat.err.invalidBaseUrl' })
          return
        }
        setApiSaving(true)
        setChatError(null)
        try {
          const response = await fetch(CHAT_CONFIG_URL, {
            method: 'POST', credentials: 'same-origin', cache: 'no-store',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ apiKey: apiKey || undefined, baseUrl, model, protocol }),
          })
          let data = null
          try { data = await response.json() } catch (error) { /* handled below */ }
          if (!response.ok || !data || data.ok !== true) {
            setChatError({ key: chatErrorKey(data && data.code), detail: data && typeof data.detail === 'string' ? data.detail.slice(0, 240) : '' })
            return
          }
          const next = { loaded: true, configured: true, hasKey: true, baseUrl: data.baseUrl || baseUrl, model: data.model || model, protocol: data.protocol === 'gemini' || data.protocol === 'openai' ? data.protocol : 'auto' }
          setApiInfo(next)
          setApiForm({ apiKey: '', baseUrl: next.baseUrl, model: next.model, protocol: next.protocol })
          setShowApiKey(false)
          setApiSetup(false)
          setChatError(null)
          requestAnimationFrame(() => { if (chatInputRef.current) chatInputRef.current.focus() })
        } catch (error) {
          setChatError({ key: 'chat.err.network' })
        } finally {
          setApiSaving(false)
        }
      }

      function appendSystemNotice(text, links) {
        const message = { id: nextChatId(), role: 'system', text: String(text) }
        if (Array.isArray(links) && links.length > 0) message.links = links
        setChatMessages((prev) => [...prev, message].slice(-CHAT_MAX_MESSAGES))
      }

      function stopPendingChat() {
        const controller = chatAbortRef.current
        if (!controller) return
        chatAbortRef.current = null
        try { controller.abort() } catch (error) { /* ignore */ }
        setChatBusy(false)
      }

      async function runOpenCommand(arg) {
        const target = normalizeOpenTarget(arg)
        if (!target) {
          appendSystemNotice(t('cmd.open.usage'))
          return
        }
        if (target.kind === 'url') {
          let opened = null
          try {
            opened = window.open(target.url, '_blank')
            if (opened) { try { opened.opener = null } catch (error) { /* ignore */ } }
          } catch (error) { /* handled as blocked */ }
          if (opened) appendSystemNotice(`${t('cmd.open.urlDone')}\n${target.url}`)
          else appendSystemNotice(t('cmd.open.blocked'), [{ title: target.url, url: target.url }])
          return
        }
        try {
          const response = await fetch(CHAT_OPEN_URL, {
            method: 'POST', credentials: 'same-origin', cache: 'no-store',
            headers: { 'content-type': 'application/json' }, body: JSON.stringify({ path: target.path }),
          })
          let data = null
          try { data = await response.json() } catch (error) { /* handled below */ }
          if (response.ok && data && data.ok === true) {
            appendSystemNotice(`${t('cmd.open.folderDone')}\n${target.path}`)
            return
          }
          const code = data && typeof data.code === 'string' ? data.code : 'open_failed'
          const key = code === 'not_found' ? 'cmd.open.notFound' : code === 'not_directory' ? 'cmd.open.notDir'
            : code === 'invalid_request' ? 'cmd.open.usage' : 'cmd.open.failed'
          appendSystemNotice(t(key))
        } catch (error) {
          appendSystemNotice(t('cmd.open.failed'))
        }
      }

      async function runSearchCommand(arg) {
        const query = arg.replace(/\s+/g, ' ').trim().slice(0, 200)
        if (!query) {
          appendSystemNotice(t('cmd.search.usage'))
          return
        }
        const searchUrl = searchPageUrl(query)
        let opened = null
        try {
          opened = window.open(searchUrl, '_blank')
          if (opened) { try { opened.opener = null } catch (error) { /* ignore */ } }
        } catch (error) { /* handled as blocked */ }
        let results = []
        try {
          const response = await fetch(`${CHAT_SEARCH_URL}?q=${encodeURIComponent(query)}`, { credentials: 'same-origin', cache: 'no-store' })
          let data = null
          try { data = await response.json() } catch (error) { /* handled below */ }
          if (response.ok && data && data.ok === true && Array.isArray(data.results)) results = data.results
          else results = null
        } catch (error) { results = null }
        const links = Array.isArray(results)
          ? results.slice(0, 6).map((item) => ({ title: item.title || item.url, url: item.url })).filter((item) => item.url)
          : []
        if (links.length > 0) {
          appendSystemNotice(opened ? t('cmd.search.done') : t('cmd.search.blocked'), links)
          return
        }
        const searchLink = [{ title: searchUrl, url: searchUrl }]
        if (results === null) appendSystemNotice(opened ? t('cmd.search.failed') : t('cmd.search.blocked'), searchLink)
        else appendSystemNotice(opened ? t('cmd.search.none') : t('cmd.search.blocked'), searchLink)
      }

      async function runChatCommand(command) {
        if (command.name === 'help') {
          setChatError(null)
          appendSystemNotice(t('cmd.help'))
          return
        }
        if (command.name === 'clear') {
          stopPendingChat()
          setChatError(null)
          const notice = { id: nextChatId(), role: 'system', text: t('cmd.clear') }
          setChatMessages([notice])
          saveChatMessages([notice])
          return
        }
        if (command.name === 'reset') {
          stopPendingChat()
          setChatError(null)
          setChatDraft('')
          setMemoryMessages([])
          setChatMessages([])
          saveChatMessages([])
          let cleared = false
          try { await postChatMemory([]); cleared = true } catch (error) { /* reported below */ }
          const notice = { id: nextChatId(), role: 'system', text: t(cleared ? 'cmd.reset.done' : 'cmd.reset.failed') }
          setChatMessages([notice])
          saveChatMessages([notice])
          return
        }
        if (command.name === 'open') { await runOpenCommand(command.arg); return }
        if (command.name === 'search') { await runSearchCommand(command.arg); return }
        appendSystemNotice(t('cmd.unknown'))
      }

      async function sendChat(event) {
        if (event && event.preventDefault) event.preventDefault()
        const text = chatDraft.replace(/\s+/g, ' ').trim().slice(0, CHAT_INPUT_LIMIT)
        if (!text) return
        if (isChatEasterEgg(text)) {
          setChatDraft('')
          setChatError(null)
          try {
            const opened = window.open(CHAT_EASTER_EGG_URL, '_blank')
            if (opened) { try { opened.opener = null } catch (error) { /* ignore */ } }
          } catch (error) { /* a blocked popup is still not answered */ }
          return
        }
        const command = parseChatCommand(text)
        if (command) {
          setChatDraft('')
          await runChatCommand(command)
          return
        }
        if (chatBusy) return
        if (!apiInfo.configured) { setApiSetup(true); setChatError({ key: 'chat.err.not_configured' }); return }
        const userMsg = { id: nextChatId(), role: 'user', text }
        const nextMemory = chatMemoryOnly([...memoryMessages, userMsg]).slice(-CHAT_MAX_MESSAGES)
        setChatMessages((prev) => [...prev, userMsg].slice(-CHAT_MAX_MESSAGES))
        setMemoryMessages(nextMemory)
        setChatDraft('')
        setChatBusy(true)
        setChatError(null)
        const controller = new AbortController()
        chatAbortRef.current = controller
        try {
          const messages = nextMemory.slice(-API_HISTORY_LIMIT).map((msg) => ({ role: msg.role === 'user' ? 'user' : 'assistant', content: msg.text }))
          const response = await fetch(CHAT_API_URL, {
            method: 'POST', credentials: 'same-origin', cache: 'no-store', signal: controller.signal,
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ messages }),
          })
          let data = null
          try { data = await response.json() } catch (error) { /* handled below */ }
          if (controller.signal.aborted) return
          if (!response.ok || !data || data.ok !== true) {
            const code = data && typeof data.code === 'string' ? data.code : 'unknown'
            if (code === 'not_configured') {
              setApiInfo((prev) => ({ ...prev, configured: false }))
              setApiSetup(true)
            }
            setChatError({ key: chatErrorKey(code), detail: data && typeof data.detail === 'string' ? data.detail.slice(0, 240) : '' })
            return
          }
          const reply = ensureAdverbCatchphrase(data.reply)
          const petMsg = { id: nextChatId(), role: 'pet', text: reply }
          setChatMessages((prev) => [...prev, petMsg].slice(-CHAT_MAX_MESSAGES))
          setMemoryMessages((prev) => chatMemoryOnly([...prev, petMsg]).slice(-CHAT_MAX_MESSAGES))
          showBubble(t('chat.replyBubble'), 2600, 'happy')
          showReaction('nod', 1150)
          spawnParticles(['heart', 'star', 'star'])
        } catch (error) {
          if (!error || error.name !== 'AbortError') setChatError({ key: 'chat.err.network' })
        } finally {
          if (chatAbortRef.current === controller) chatAbortRef.current = null
          if (!controller.signal.aborted) setChatBusy(false)
        }
      }

      function openMenuAt(x, y) {
        if (rhythmRef.current) return
        if (feedStage) stopFeedingSilently()
        const vw = window.innerWidth
        const vh = window.innerHeight
        setChatOpen(false)
        setLibraryOpen(false)
        setNookMenu(null)
        setMenu({ x: clamp(x, 8, Math.max(8, vw - 220)), y: clamp(y, 8, Math.max(8, vh - 392)) })
      }

      function closeMenuAndRefocus() {
        setMenu(null)
        requestAnimationFrame(() => { if (rigRef.current) rigRef.current.focus() })
      }

      function chooseMenu(action) {
        if (action !== 'play') endPlay()
        if (action === 'pat') pat()
        else if (action === 'nod') nodHello(true)
        else if (action === 'chat') { openChat(); return }
        else if (action === 'play') play()
        else if (action === 'feed') { startFeeding(); return }
        else if (action === 'hide') { hidePet(); return }
        else if (action === 'library') { openLibrary(); return }
        else if (action === 'home') goHome()
        else if (action === 'reset') resetPet()
        closeMenuAndRefocus()
      }

      function chooseSize(size) {
        if (size === 'S' || size === 'M' || size === 'L') {
          setPrefs((prev) => ({ ...prev, size }))
          closeMenuAndRefocus()
        }
      }

      function onPointerDown(event) {
        if (event.button !== 0) return
        if (rhythmRef.current) {
          event.preventDefault()
          pauseRhythm()
          return
        }
        endPlay()
        const geom = geometryRef.current
        dragRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX, startY: event.clientY,
          originX: prefs.xPct, originY: prefs.yPct,
          moved: false, lastX: event.clientX, lastT: performance.now(),
        }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch (error) { /* older engines */ }
        // Keep the geometry handy for pointer moves in the same tick.
        geometryRef.current = geom
      }

      function onPointerMove(event) {
        const drag = dragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return
        const dx = event.clientX - drag.startX
        const dy = event.clientY - drag.startY
        if (!drag.moved && Math.hypot(dx, dy) > 5) {
          drag.moved = true
          setDragging(true)
        }
        if (!drag.moved) return
        const geom = geometryRef.current
        const nx = clamp(drag.originX + dx / Math.max(1, geom.freeW), 0, 1)
        const ny = clamp(drag.originY + dy / Math.max(1, geom.freeH), 0, 1)
        const t = performance.now()
        const dt = Math.max(1, t - drag.lastT)
        const vx = (event.clientX - drag.lastX) / dt * 1000
        drag.lastX = event.clientX
        drag.lastT = t
        const targetTilt = clamp(vx * 0.015, -11, 11)
        setDragTilt((prev) => prev * 0.55 + targetTilt * 0.45)
        setPrefs((prev) => (prev.xPct === nx && prev.yPct === ny ? prev : { ...prev, xPct: nx, yPct: ny }))
      }

      function endDrag(event, cancelled) {
        const drag = dragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return
        dragRef.current = null
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch (error) { /* ignore */ }
        if (drag.moved) {
          setDragging(false)
          setDragTilt(0)
          return
        }
        if (cancelled) return
        const rect = event.currentTarget.getBoundingClientRect()
        const relX = (event.clientX - rect.left) / rect.width
        const relY = (event.clientY - rect.top) / rect.height
        // Head area = pat; lower body = poke.
        if (relY <= 0.44 && relX >= 0.10 && relX <= 0.92) pat()
        else poke()
      }

      function onPointerUp(event) { endDrag(event, false) }
      function onPointerCancel(event) { endDrag(event, true) }

      function onKeyDown(event) {
        if (rhythmRef.current) return
        const key = event.key
        if (key === 'Enter') {
          event.preventDefault()
          pat()
          return
        }
        if (key === ' ' || key === 'Spacebar') {
          event.preventDefault()
          play()
          return
        }
        if (key === 'ContextMenu' || (event.shiftKey && key === 'F10')) {
          event.preventDefault()
          const rect = event.currentTarget.getBoundingClientRect()
          openMenuAt(rect.right - 28, rect.top + 36)
          return
        }
        if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
          event.preventDefault()
          const geom = geometryRef.current
          const stepPx = event.shiftKey ? 56 : 20
          const dx = key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0
          const dy = key === 'ArrowUp' ? -1 : key === 'ArrowDown' ? 1 : 0
          setPrefs((prev) => ({
            ...prev,
            xPct: clamp(prev.xPct + dx * stepPx / Math.max(1, geom.freeW), 0, 1),
            yPct: clamp(prev.yPct + dy * stepPx / Math.max(1, geom.freeH), 0, 1),
          }))
        }
      }

      function onMenuKeyDown(event) {
        if (!menuRef.current) return
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') return
        const items = Array.from(menuRef.current.querySelectorAll('button:not([disabled])'))
        if (items.length === 0) return
        const current = items.indexOf(document.activeElement)
        let next = current
        if (event.key === 'ArrowDown') next = (current + 1 + items.length) % items.length
        else if (event.key === 'ArrowUp') next = (current - 1 + items.length) % items.length
        else if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = items.length - 1
        event.preventDefault()
        items[next].focus()
      }

      function onArtError(event) {
        const target = event.currentTarget
        if (target.src && target.src.indexOf('star-pet.png') === -1) target.src = ART_FALLBACK_URL
      }

      function resetNookPosition() {
        setPrefs((prev) => ({ ...prev, nookX: null, nookY: null }))
        setNookMenu(null)
        requestAnimationFrame(() => { if (restoreRef.current) restoreRef.current.focus() })
      }

      function onNookPointerDown(event) {
        if (event.button !== 0) return
        const g = nookGeometryRef.current
        nookDragRef.current = {
          pointerId: event.pointerId, startX: event.clientX, startY: event.clientY,
          originX: g.left, originY: g.top, moved: false,
        }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch (error) { /* older engines */ }
        setNookMenu(null)
      }

      function onNookPointerMove(event) {
        const drag = nookDragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return
        const dx = event.clientX - drag.startX
        const dy = event.clientY - drag.startY
        if (!drag.moved && Math.hypot(dx, dy) > 5) {
          drag.moved = true
          setNookDragging(true)
          setMenu(null)
        }
        if (!drag.moved) return
        if (event.cancelable) event.preventDefault()
        const g = nookGeometryRef.current
        const nx = Math.round(clamp(drag.originX + dx, 8, Math.max(8, window.innerWidth - g.width - 8)))
        const ny = Math.round(clamp(drag.originY + dy, 8, Math.max(8, window.innerHeight - g.height - 8)))
        setPrefs((prev) => (prev.nookX === nx && prev.nookY === ny ? prev : { ...prev, nookX: nx, nookY: ny }))
      }

      function endNookDrag(event, cancelled) {
        const drag = nookDragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return
        nookDragRef.current = null
        try { event.currentTarget.releasePointerCapture(event.pointerId) } catch (error) { /* ignore */ }
        if (drag.moved) {
          nookSuppressClickUntilRef.current = performance.now() + 350
          setNookDragging(false)
        } else if (cancelled) {
          setNookDragging(false)
        }
      }

      function onNookClick() {
        if (performance.now() < nookSuppressClickUntilRef.current) return
        if (prefsRef.current.collapsed) restorePet()
        else if (rigRef.current) { try { rigRef.current.focus({ preventScroll: true }) } catch (error) { /* ignore */ } }
      }

      function onNookContextMenu(event) {
        event.preventDefault()
        event.stopPropagation()
        if (nookDragRef.current && nookDragRef.current.moved) return
        const vw = window.innerWidth
        const vh = window.innerHeight
        setMenu(null)
        setChatOpen(false)
        setNookMenu({ x: clamp(event.clientX, 8, Math.max(8, vw - 220)), y: clamp(event.clientY, 8, Math.max(8, vh - 70)) })
      }

      // -------------------------------------------------------------------
      // Render helpers
      // -------------------------------------------------------------------
      const activityText = mode !== 'idle' ? t(MODE_KEY[mode] || 'activity.other') : ''
      const ActivityIcon = ACTIVITY_ICON[mode] || IconSparkle

      const nookW = Math.round(clamp(viewport.w * 0.066, 96, 124))
      const nookH = Math.round(nookW * 426 / 480)
      const nookDefaultLeft = viewport.w - 14 - nookW
      const nookDefaultTop = viewport.h - 14 - nookH
      const nookLeft = clamp(Number.isFinite(prefs.nookX) ? prefs.nookX : nookDefaultLeft, 8, Math.max(8, viewport.w - nookW - 8))
      const nookTop = clamp(Number.isFinite(prefs.nookY) ? prefs.nookY : nookDefaultTop, 8, Math.max(8, viewport.h - nookH - 8))
      nookGeometryRef.current = { left: nookLeft, top: nookTop, width: nookW, height: nookH }
      const nookLabel = prefs.collapsed ? t('restore.title') : t('nook.title')
      const nookNode = h('button', {
        ref: restoreRef, type: 'button', className: `sp-restore${nookDragging ? ' is-dragging' : ''}`,
        style: { left: `${nookLeft}px`, top: `${nookTop}px`, width: `${nookW}px`, height: `${nookH}px` },
        title: nookLabel, 'aria-label': nookLabel,
        onClick: onNookClick,
        onPointerDown: onNookPointerDown, onPointerMove: onNookPointerMove,
        onPointerUp: (event) => endNookDrag(event, false), onPointerCancel: (event) => endNookDrag(event, true),
        onContextMenu: onNookContextMenu, onDragStart: (event) => event.preventDefault(),
      }, h('img', { className: 'sp-nook-art', src: NOOK_URL, alt: '', draggable: false }))
      const nookMenuNode = nookMenu ? h('div', {
        ref: nookMenuRef, className: 'sp-menu sp-nook-menu', role: 'menu', 'aria-label': t('nook.menu.label'),
        style: { left: `${nookMenu.x}px`, top: `${nookMenu.y}px` }, onContextMenu: (event) => event.preventDefault(),
      }, h('button', {
        type: 'button', role: 'menuitem', className: 'sp-menu-item', onClick: resetNookPosition,
      }, h('span', { className: 'sp-mi' }, h(IconHome, { size: 17 })), h('span', null, t('nook.reset')))) : null

      const cloneLayer = []
      if (remote.subagents && remote.subagents.length > 0) {
        const spots = [
          { offset: 0.08, y: 0.31, scale: 0.92 },
          { offset: 0.25, y: 0.40, scale: 0.84 },
          { offset: 0.37, y: 0.50, scale: 0.74 },
          { offset: 0.20, y: 0.23, scale: 0.66 },
          { offset: 0.43, y: 0.56, scale: 0.60 },
        ]
        const base = Math.max(34, Math.round(width * 0.26))
        remote.subagents.slice(0, MAX_CLONES).forEach((sub, i) => {
          const spot = spots[i]
          const cloneW = Math.round(base * spot.scale)
          const cloneX = onLeft ? width * (0.92 + spot.offset) - cloneW / 2 : width * (0.08 - spot.offset) - cloneW / 2
          const cloneY = height * spot.y - (cloneW * ART_RATIO) / 2
          cloneLayer.push(h('div', {
            key: `clone-${sub.token}`,
            className: 'sp-clone',
            style: {
              left: `${cloneX}px`, top: `${cloneY}px`, width: `${cloneW}px`,
              '--sp-delay': `${-(i * 0.47).toFixed(2)}s`,
            },
          }, h('img', { src: ART_URL, alt: '', draggable: false, onError: onArtError })))
        })
      }
      const extraClones = remote.subagents ? remote.subagents.length - MAX_CLONES : 0

      const particleNodes = particles.map((particle) => {
        const Icon = PARTICLE_ICON[particle.kind] || IconSparkle
        const diameter = Math.max(12, particle.size)
        return h('span', {
          key: `fx-${particle.id}`,
          className: 'sp-particle',
          'data-kind': particle.kind,
          style: {
            left: `${particle.x}%`, top: `${particle.y}%`, width: `${diameter}px`, height: `${diameter}px`,
            '--sp-dx': `${particle.dx}px`, '--sp-dy': `${particle.dy}px`, '--sp-rot': `${particle.rot}deg`,
            '--sp-delay': `${particle.delay}ms`, '--sp-dur': `${particle.dur}ms`, '--sp-scale': particle.scale,
          },
        }, h(Icon, { size: diameter }))
      })

      const reactionClass = reaction ? ` sp-react-${reaction.kind}` : ''
      const feedClass = feedStage === 'moving' ? ` sp-feed-walking sp-feed-busy sp-run-${feedRunDir}` : feedStage === 'eating' ? ' sp-feed-eating sp-feed-busy' : ''
      const nookClass = nookReturning ? ` sp-nook-returning sp-feed-walking sp-feed-busy sp-run-${nookRunDir}` : ''
      const rhythmClass = rhythmView ? ' sp-rhythm-on' : ''
      const rootClass = `sp-root${onLeft ? ' sp-on-left' : ''} sp-m-${mode}${feedClass}${nookClass}${rhythmClass}`
      const rigClass = `sp-rig sp-mode-${mode}${dragging ? ' is-dragging' : ''}`
      const activity = mode !== 'idle' ? h('div', { className: 'sp-activity', 'aria-hidden': true },
        h('span', { className: `sp-activity-icon sp-act-${mode}` }, h(ActivityIcon, { size: 18 })),
        h('span', null, activityText),
      ) : null
      let gestureNode = null
      if (reaction && reaction.kind === 'nod') {
        gestureNode = h('span', {
          key: `gesture-${reaction.id}`, className: 'sp-gesture sp-gesture-nod', 'aria-hidden': true,
          style: onLeft ? { left: '-3%' } : { right: '-3%' },
        }, h(IconNodMark, { size: 24 }))
      }

      // Scale the ornate frame with the line: compact for short reactions,
      // roomier for long feed/chat prompts, but always leave the text readable.
      const bubbleUnits = bubble ? Array.from(bubble.text).reduce((sum, ch) => sum + (ch.codePointAt(0) > 0x2e80 ? 1 : 0.55), 0) : 0
      let bubbleMaxW = 260
      let bubbleFont = 13.25
      if (bubbleUnits > 55) { bubbleMaxW = 350; bubbleFont = 11.25 }
      else if (bubbleUnits > 42) { bubbleMaxW = 325; bubbleFont = 11.75 }
      else if (bubbleUnits > 26) { bubbleMaxW = 305; bubbleFont = 12 }
      else if (bubbleUnits > 18) { bubbleMaxW = 285; bubbleFont = 12.5 }
      const bubbleW = Math.min(bubbleMaxW, Math.max(160, viewport.w - 24))
      const bubbleFontPx = Math.round(bubbleFont * Math.min(1, bubbleW / bubbleMaxW) * 100) / 100
      const bubbleRootLeft = left + (feedWalk ? feedWalk.dx : 0)
      const bubbleLeft = Math.min(Math.max(bubbleRootLeft + width / 2 - bubbleW / 2, 12), Math.max(12, viewport.w - 12 - bubbleW))
      const bubbleStyle = { left: `${bubbleLeft - bubbleRootLeft}px`, right: 'auto', width: `${bubbleW}px` }
      const bubbleNode = bubble ? h('div', {
        key: `bubble-${bubble.id}`, className: 'sp-bubble', role: 'status', 'aria-live': 'polite',
        'aria-atomic': 'true', 'data-kind': bubble.kind, style: bubbleStyle,
      },
        h('img', { className: 'sp-bubble-art', src: BUBBLE_URL, alt: '', 'aria-hidden': true, draggable: false }),
        h('span', { className: 'sp-bubble-text', style: { fontSize: `${bubbleFontPx}px` } }, bubble.text),
      ) : null

      let menuNode = null
      if (menu) {
        const item = (action, label, Icon) => h('button', {
          type: 'button', role: 'menuitem', className: 'sp-menu-item', onClick: () => chooseMenu(action),
        }, h('span', { className: 'sp-mi' }, h(Icon, { size: 17 })), h('span', null, label))
        menuNode = h('div', {
          ref: menuRef, className: 'sp-menu', role: 'menu', 'aria-label': t('menu.label'),
          style: { left: `${menu.x}px`, top: `${menu.y}px` }, onKeyDown: onMenuKeyDown,
          onBlur: (event) => {
            // Focus moving to another control outside closes the menu. A null
            // relatedTarget can also mean a pointer pressed a non-focusable
            // part of the menu, so keep it open in that case for the click.
            if (event.relatedTarget && menuRef.current && !menuRef.current.contains(event.relatedTarget)) setMenu(null)
          },
          onContextMenu: (e) => e.preventDefault(),
        },
          item('pat', t('menu.pat'), IconHeart),
          item('nod', t('menu.nod'), IconNodMark),
          item('chat', t('menu.chat'), IconChat),
          item('play', t('menu.play'), IconPlay),
          item('feed', t('menu.feed'), IconFish),
          item('hide', t('menu.hide'), IconTuck),
          h('div', { className: 'sp-menu-sep', role: 'separator' }),
          h('div', { className: 'sp-size-row' },
            h('span', null, t('menu.size')),
            h('div', { className: 'sp-size-options', role: 'group', 'aria-label': t('menu.size') },
              ['S', 'M', 'L'].map((size) => h('button', {
                key: size, type: 'button', role: 'menuitemradio', className: 'sp-size-btn',
                'aria-checked': prefs.size === size ? 'true' : 'false',
                onClick: () => chooseSize(size), 'aria-label': `${t('menu.size')} ${t(`menu.size.${size.toLowerCase()}`)}`,
              }, t(`menu.size.${size.toLowerCase()}`))))),
          h('div', { className: 'sp-menu-sep', role: 'separator' }),
          item('home', t('menu.home'), IconHome),
          item('reset', t('menu.reset'), IconReset),
          h('div', { className: 'sp-menu-sep', role: 'separator' }),
          item('library', t('menu.library'), IconMusic),
        )
      }

      let chatNode = null
      if (chatOpen) {
        const messageRow = (msg) => {
          if (msg.role === 'system') {
            return h('div', { key: msg.id, className: 'sp-msg sp-msg-system', role: 'status' },
              h('div', { className: 'sp-msg-bubble' },
                msg.text,
                Array.isArray(msg.links) && msg.links.length > 0 ? h('div', { className: 'sp-links' },
                  msg.links.map((link, index) => h('a', {
                    key: `${msg.id}-link-${index}`, className: 'sp-link', href: link.url,
                    target: '_blank', rel: 'noopener noreferrer', title: link.url,
                  }, link.title))) : null))
          }
          return h('div', { key: msg.id, className: `sp-msg sp-msg-${msg.role}` },
            msg.role === 'pet' ? h('span', { className: 'sp-msg-avatar', 'aria-hidden': true }, h(IconSparkle, { size: 12 })) : null,
            h('div', { className: 'sp-msg-bubble' }, msg.text))
        }
        const errorNode = chatError ? h('div', { className: 'sp-chat-error', role: 'alert' },
          t(chatError.key), chatError.detail ? `\n${chatError.detail}` : '') : null
        let chatBody = null
        if (!apiInfo.loaded) {
          chatBody = h('div', { className: 'sp-chat-loading', role: 'status' },
            h(IconSparkle, { size: 22 }), h('span', null, t('chat.apiLoading')))
        } else if (apiSetup) {
          chatBody = h('form', { className: 'sp-chat-setup', onSubmit: saveApiSettings, noValidate: true },
            h('h3', { className: 'sp-chat-setup-title' }, t('chat.setupTitle')),
            h('p', { className: 'sp-chat-setup-intro' }, t('chat.setupIntro')),
            errorNode,
            h('label', { className: 'sp-chat-field' },
              h('span', { className: 'sp-chat-label' }, t('chat.apiKey')),
              h('span', { className: 'sp-chat-key-row' },
                h('input', {
                  className: 'sp-chat-field-input', type: showApiKey ? 'text' : 'password', value: apiForm.apiKey,
                  placeholder: apiInfo.hasKey ? t('chat.apiKeySavedPlaceholder') : t('chat.apiKeyPlaceholder'),
                  autoComplete: 'off', spellCheck: false, 'aria-label': t('chat.apiKey'),
                  onChange: (event) => setApiForm((prev) => ({ ...prev, apiKey: event.target.value })),
                }),
                h('button', {
                  type: 'button', className: 'sp-chat-key-toggle',
                  onClick: () => setShowApiKey((value) => !value),
                }, showApiKey ? t('chat.hideKey') : t('chat.showKey')))),
            h('label', { className: 'sp-chat-field' },
              h('span', { className: 'sp-chat-label' }, t('chat.protocol')),
              h('select', {
                className: 'sp-chat-field-input sp-chat-protocol',
                value: apiForm.protocol,
                'aria-label': t('chat.protocol'),
                onChange: (event) => setApiForm((prev) => ({ ...prev, protocol: event.target.value })),
              },
                h('option', { value: 'auto' }, t('chat.protocolAuto')),
                h('option', { value: 'openai' }, t('chat.protocolOpenAI')),
                h('option', { value: 'gemini' }, t('chat.protocolGemini'))),
              h('span', { className: 'sp-chat-hint' }, t('chat.protocolHint'))),
            h('label', { className: 'sp-chat-field' },
              h('span', { className: 'sp-chat-label' }, t('chat.baseUrl')),
              h('input', {
                className: 'sp-chat-field-input', type: 'url', value: apiForm.baseUrl,
                placeholder: t('chat.baseUrlPlaceholder'), autoComplete: 'off', spellCheck: false,
                'aria-label': t('chat.baseUrl'),
                onChange: (event) => setApiForm((prev) => ({ ...prev, baseUrl: event.target.value })),
              }),
              h('span', { className: 'sp-chat-hint' }, t('chat.baseUrlHint'))),
            h('label', { className: 'sp-chat-field' },
              h('span', { className: 'sp-chat-label' }, t('chat.model')),
              h('input', {
                className: 'sp-chat-field-input', type: 'text', value: apiForm.model,
                placeholder: t('chat.modelPlaceholder'), autoComplete: 'off', spellCheck: false,
                'aria-label': t('chat.model'),
                onChange: (event) => setApiForm((prev) => ({ ...prev, model: event.target.value })),
              }),
              h('span', { className: 'sp-chat-hint' }, t('chat.modelHint'))),
            h('button', { type: 'submit', className: 'sp-chat-save', disabled: apiSaving },
              apiSaving ? t('chat.savingApi') : t('chat.saveApi')),
            h('div', { className: 'sp-chat-privacy' }, t('chat.apiPrivacy'), h('br'), t('chat.apiStoredNote'), h('br'), t('chat.apiKeepMemory')))
        } else if (!memoryLoaded) {
          chatBody = h('div', { className: 'sp-chat-loading', role: 'status' },
            h(IconSparkle, { size: 22 }), h('span', null, t('chat.memoryLoading')))
        } else {
          chatBody = h(React.Fragment, null,
            h('div', { className: 'sp-chat-log', ref: chatLogRef, role: 'log', 'aria-live': 'polite', 'aria-relevant': 'additions' },
              h('div', { className: 'sp-msg sp-msg-pet sp-msg-welcome' },
                h('span', { className: 'sp-msg-avatar', 'aria-hidden': true }, h(IconSparkle, { size: 12 })),
                h('div', { className: 'sp-msg-bubble' }, t('chat.welcome'))),
              chatMessages.map(messageRow),
              chatBusy ? h('div', { className: 'sp-msg sp-msg-pet sp-msg-typing', role: 'status' },
                h('span', { className: 'sp-msg-avatar', 'aria-hidden': true }, h(IconSparkle, { size: 12 })),
                h('div', { className: 'sp-msg-bubble' },
                  h('span', { className: 'sp-typing-dots', 'aria-hidden': true }, h('i'), h('i'), h('i')),
                  h('span', null, t('chat.typing')))) : null),
            errorNode,
            h('form', { className: 'sp-chat-form', onSubmit: sendChat, noValidate: true },
              h('input', {
                ref: chatInputRef, className: 'sp-chat-input', type: 'text', value: chatDraft,
                maxLength: CHAT_INPUT_LIMIT, placeholder: t('chat.placeholder'), 'aria-label': t('chat.placeholder'),
                autoComplete: 'off', spellCheck: false, enterKeyHint: 'send',
                onChange: (event) => setChatDraft(event.target.value),
              }),
              h('button', {
                type: 'submit', className: 'sp-chat-send', title: t('chat.send'), 'aria-label': t('chat.send'),
                disabled: chatBusy || !chatDraft.trim(),
              }, h(IconSend, { size: 15 }), h('span', null, t('chat.send')))),
            h('div', { className: 'sp-chat-foot' }, t('chat.localNote')))
        }
        chatNode = h('section', {
          className: 'sp-chat', role: 'dialog', 'aria-label': t('chat.title'),
          style: { left: `${chatPos.x}px`, top: `${chatPos.y}px` },
          onPointerDown: (event) => event.stopPropagation(),
        },
          h('div', { className: 'sp-chat-head' },
            h('span', { className: 'sp-chat-avatar', 'aria-hidden': true }, h(IconChat, { size: 19 })),
            h('div', { className: 'sp-chat-heading' },
              h('strong', { className: 'sp-chat-title' }, t('chat.title')),
              h('span', { className: 'sp-chat-sub' }, t('chat.subtitle'))),
            !apiSetup && apiInfo.loaded ? h('button', {
              type: 'button', className: 'sp-chat-settings-btn', title: t('chat.apiSettings'), 'aria-label': t('chat.apiSettings'),
              disabled: chatBusy, onClick: openApiSettings,
            }, t('chat.apiSettings')) : null,
            h('button', {
              type: 'button', className: 'sp-chat-close', title: t('chat.close'), 'aria-label': t('chat.close'),
              onClick: () => { setChatOpen(false); if (rigRef.current) rigRef.current.focus() },
            }, h(IconClose, { size: 16 }))),
          chatBody)
      }

      let libraryNode = null
      if (libraryOpen) {
        const libraryTitleOf = (track) => String(track.title || String(track.name || '').replace(/\.[^.]+$/, '') || '—')
        const libraryArtistOf = (track) => String(track.artist || t('library.unknownArtist'))
        let libraryBodyNode
        if (libraryLoading && !libraryLoaded) {
          libraryBodyNode = h('div', { className: 'sp-library-empty sp-library-loading', role: 'status' },
            h('span', { className: 'sp-library-spinner', 'aria-hidden': true }),
            h('span', null, t('library.loading')))
        } else if (libraryTracks.length === 0) {
          libraryBodyNode = h('div', { className: 'sp-library-empty' },
            h('div', { className: 'sp-library-empty-icon', 'aria-hidden': true }, h(IconMusic, { size: 30 })),
            h('strong', null, t('library.emptyTitle')),
            h('span', null, t('library.emptyHint')))
        } else {
          libraryBodyNode = h('ul', { className: 'sp-library-list', 'aria-label': t('library.listLabel') },
            libraryTracks.map((track) => {
              const title = libraryTitleOf(track)
              const artist = libraryArtistOf(track)
              const current = track.id === libraryPlayerTrackId
              const cover = track.hasJacket && libraryCoverFailedId !== track.id
              return h('li', { key: track.id, className: `sp-library-row${current ? ' is-current' : ''}${current && libraryPlayerPlaying ? ' is-playing' : ''}` },
                h('button', {
                  type: 'button', className: 'sp-library-pick', title: `${t('library.player.play')} · ${title}`,
                  'aria-label': `${t('library.player.play')} ${title} — ${artist}`, 'aria-pressed': current && libraryPlayerPlaying ? 'true' : 'false',
                  onClick: () => handleLibraryTrackClick(track.id),
                },
                  h('span', { className: 'sp-library-thumb', 'aria-hidden': true },
                    h('span', { className: 'sp-library-thumb-fallback' }, h(IconMusic, { size: 16 })),
                    cover ? h('img', {
                      key: `${track.id}-${libraryArtworkVersion}`, className: 'sp-library-thumb-image', src: libraryTrackArtworkUrl(track.id),
                      alt: '', loading: 'lazy', draggable: false, onError: () => setLibraryCoverFailedId(track.id),
                    }) : null),
                  h('span', { className: 'sp-library-info' },
                    h('span', { className: 'sp-library-name', title }, title),
                    h('span', { className: 'sp-library-small', title: track.name }, artist)),
                  current ? h('span', { className: 'sp-library-now-bars', 'aria-hidden': true }, h('span'), h('span'), h('span')) : null),
                h('button', {
                  type: 'button', className: 'sp-library-remove', disabled: libraryBusy,
                  title: t('library.remove'), 'aria-label': `${t('library.remove')} ${title}`,
                  onClick: () => handleLibraryRemove(track),
                }, t('library.remove')))
            }))
        }

        let libraryPlayerNode = null
        if (libraryTracks.length > 0) {
          const current = libraryTracks.find((track) => track.id === libraryPlayerTrackId) || libraryTracks[0]
          const title = libraryTitleOf(current)
          const artist = libraryArtistOf(current)
          const isCurrent = current.id === libraryPlayerTrackId
          const playingCurrent = Boolean(isCurrent && libraryPlayerPlaying)
          const cover = current.hasJacket && libraryCoverFailedId !== current.id
          const duration = Number.isFinite(libraryPlayerDuration) ? libraryPlayerDuration : 0
          const position = duration > 0 ? clamp(libraryPlayerPosition, 0, duration) : 0
          const progress = duration > 0 ? clamp((position / duration) * 100, 0, 100) : 0
          const modeButton = (mode, Icon, label) => h('button', {
            type: 'button', className: `sp-library-mode${libraryPlayerMode === mode ? ' is-active' : ''}`, 'data-player-mode': mode,
            title: label, 'aria-label': label, 'aria-pressed': libraryPlayerMode === mode ? 'true' : 'false',
            onClick: () => chooseLibraryPlaybackMode(mode),
          }, h(Icon, { size: 15 }), h('span', null, label))
          libraryPlayerNode = h('div', {
            className: `sp-library-player${playingCurrent ? ' is-playing' : ''}${libraryPlayerLoading ? ' is-loading' : ''}`,
            'aria-label': t('library.player.heading'), 'aria-busy': libraryPlayerLoading ? 'true' : 'false',
          },
            h('div', { className: 'sp-library-art' },
              h('span', { className: 'sp-library-art-fallback', 'aria-hidden': true }, h(IconMusic, { size: 64 })),
              cover ? h('img', {
                key: `art-${current.id}-${libraryArtworkVersion}`, className: 'sp-library-art-image', src: libraryTrackArtworkUrl(current.id),
                alt: `${title} ${t('library.player.cover') || ''}`, draggable: false, onError: () => setLibraryCoverFailedId(current.id),
              }) : null,
              libraryPlayerLoading ? h('span', { className: 'sp-library-art-loading', 'aria-hidden': true }) : null),
            h('div', { className: 'sp-library-now-text' },
              h('span', { className: 'sp-library-now-heading' }, t('library.player.heading')),
              h('strong', { className: 'sp-library-now-title', title }, title),
              h('span', { className: 'sp-library-now-artist', title: artist }, artist),
              h('button', {
                type: 'button', className: 'sp-library-edit-open', title: t('library.edit.open'),
                'aria-haspopup': 'dialog', 'aria-expanded': libraryEditorOpen ? 'true' : 'false',
                onClick: () => openLibraryEditor(current),
              }, h('span', { className: 'sp-library-edit-icon', 'aria-hidden': true }, '✎'), h('span', null, t('library.edit.open')))),
            h('div', { className: 'sp-library-timeline' },
              h('div', { className: 'sp-library-seek-wrap' },
                h('input', {
                  ref: librarySeekInputRef, type: 'range', className: 'sp-library-seek', min: 0, max: duration > 0 ? duration : 1, step: '0.05', value: position,
                  disabled: duration <= 0, 'aria-label': t('library.player.progress'),
                  style: { '--sp-player-progress': `${progress.toFixed(2)}%` }, onChange: (event) => seekLibraryPlayback(event.currentTarget.value),
                  title: t('library.player.progress'),
                }),
                h('div', { className: 'sp-library-seek-hit', 'aria-hidden': true, ...librarySeekPointerProps })),
              h('div', { className: 'sp-library-time' },
                h('span', null, formatPlaybackTime(position)), h('span', null, formatPlaybackTime(duration)))),
            h('div', { className: 'sp-library-transport' },
              h('button', {
                type: 'button', className: 'sp-library-transport-btn', title: t('library.player.previous'), 'aria-label': t('library.player.previous'),
                onClick: playPreviousLibraryTrack,
              }, h(IconPrevious, { size: 22 })),
              h('button', {
                type: 'button', className: 'sp-library-play', title: t(playingCurrent ? 'library.player.pause' : 'library.player.play'),
                'aria-label': t(playingCurrent ? 'library.player.pause' : 'library.player.play'), 'aria-pressed': playingCurrent ? 'true' : 'false',
                onClick: toggleLibraryPlayback,
              }, libraryPlayerLoading
                ? h('span', { className: 'sp-library-player-spinner', 'aria-hidden': true })
                : h(playingCurrent ? IconPause : IconPlay, { size: 26 })),
              h('button', {
                type: 'button', className: 'sp-library-transport-btn', title: t('library.player.next'), 'aria-label': t('library.player.next'),
                onClick: playNextLibraryTrack,
              }, h(IconNext, { size: 22 }))),
            h('div', { className: 'sp-library-modes', role: 'group', 'aria-label': t('library.player.heading') },
              modeButton('shuffle', IconShuffle, t('library.player.shuffle')),
              modeButton('single-loop', (props) => h(IconRepeat, { ...props, one: true }), t('library.player.singleLoop')),
              modeButton('list-loop', IconRepeat, t('library.player.listLoop'))),
            libraryPlayerError ? h('div', { className: 'sp-library-player-error', role: 'alert' }, libraryPlayerError) : null,
            h('div', { className: 'sp-library-volume' },
              h(IconVolume, { size: 17 }),
              h('div', { className: 'sp-library-volume-wrap' },
                h('input', {
                  ref: libraryVolumeInputRef, type: 'range', className: 'sp-library-volume-slider', min: 0, max: 1, step: '0.01', value: libraryVolume,
                  style: { '--sp-player-progress': `${Math.round(clamp(libraryVolume, 0, 1) * 100)}%` },
                  'aria-label': t('library.player.volume'), onChange: (event) => updateLibraryVolume(event.currentTarget.value),
                  title: t('library.player.volume'),
                }),
                h('div', { className: 'sp-library-volume-hit', 'aria-hidden': true, ...libraryVolumePointerProps })),
              h('span', { className: 'sp-library-volume-value' }, `${Math.round(libraryVolume * 100)}%`)))
        }

        let libraryEditorNode = null
        if (libraryEditorOpen && libraryTracks.length > 0) {
          const editTrack = libraryTracks.find((track) => track.id === libraryPlayerTrackId) || libraryTracks[0]
          const existingCover = editTrack.hasJacket && libraryCoverFailedId !== editTrack.id
          const editorPreview = libraryEditorArtwork || (existingCover ? libraryTrackArtworkUrl(editTrack.id) : '')
          libraryEditorNode = h('div', {
            className: 'sp-library-editor-backdrop',
            onPointerDown: (event) => { if (event.target === event.currentTarget && !libraryEditorBusy) closeLibraryEditor() },
          },
            h('form', {
              className: 'sp-library-editor', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('library.edit.heading'),
              onSubmit: saveLibraryMetadata, noValidate: true,
            },
              h('div', { className: 'sp-library-editor-head' },
                h('div', { className: 'sp-library-editor-heading' },
                  h('strong', null, t('library.edit.heading')),
                  h('span', { title: editTrack.name }, editTrack.name)),
                h('button', {
                  type: 'button', className: 'sp-library-editor-close', title: t('library.edit.cancel'), 'aria-label': t('library.edit.cancel'),
                  disabled: libraryEditorBusy, onClick: closeLibraryEditor,
                }, h(IconClose, { size: 14 }))),
              h('div', { className: 'sp-library-editor-content' },
                h('div', { className: 'sp-library-editor-cover' },
                  h('div', { className: 'sp-library-editor-cover-frame' },
                    editorPreview
                      ? h('img', { className: 'sp-library-editor-cover-image', src: editorPreview, alt: '', draggable: false })
                      : h('span', { className: 'sp-library-editor-cover-fallback', 'aria-hidden': true }, h(IconMusic, { size: 30 }))),
                  h('button', {
                    type: 'button', className: 'sp-library-editor-upload', disabled: libraryEditorBusy,
                    onClick: () => { if (libraryArtworkInputRef.current) libraryArtworkInputRef.current.click() },
                  }, libraryEditorArtworkName || editTrack.hasJacket ? t('library.edit.replaceCover') : t('library.edit.chooseCover')),
                  h('input', {
                    ref: libraryArtworkInputRef, type: 'file', className: 'sp-library-file', accept: LIBRARY_ARTWORK_ACCEPT,
                    tabIndex: -1, 'aria-hidden': 'true', onChange: handleLibraryArtworkFile,
                  })),
                h('div', { className: 'sp-library-editor-fields' },
                  h('label', { className: 'sp-library-editor-field' },
                    h('span', null, t('library.edit.name')),
                    h('input', {
                      ref: libraryEditorTitleRef, type: 'text', name: 'title', value: libraryEditorTitle, maxLength: 160,
                      placeholder: t('library.edit.namePlaceholder'), autoComplete: 'off', spellCheck: false, disabled: libraryEditorBusy,
                      onChange: (event) => setLibraryEditorTitle(event.target.value),
                    })),
                  h('label', { className: 'sp-library-editor-field' },
                    h('span', null, t('library.edit.artist')),
                    h('input', {
                      type: 'text', name: 'artist', value: libraryEditorArtist, maxLength: 160,
                      placeholder: t('library.edit.artistPlaceholder'), autoComplete: 'off', spellCheck: false, disabled: libraryEditorBusy,
                      onChange: (event) => setLibraryEditorArtist(event.target.value),
                    })))),
              h('p', { className: 'sp-library-editor-hint' }, t('library.edit.coverHint')),
              libraryEditorBusy || libraryEditorArtworkName
                ? h('div', { className: 'sp-library-editor-status', role: 'status' },
                  libraryEditorBusy ? t('library.edit.processing') : `${t('library.edit.coverReady')} · ${libraryEditorArtworkName}`) : null,
              libraryEditorError ? h('div', { className: 'sp-library-editor-error', role: 'alert' }, libraryEditorError) : null,
              h('div', { className: 'sp-library-editor-actions' },
                h('button', {
                  type: 'button', className: 'sp-library-editor-cancel', disabled: libraryEditorBusy,
                  onClick: closeLibraryEditor,
                }, t('library.edit.cancel')),
                h('button', {
                  type: 'submit', className: 'sp-library-editor-save',
                  disabled: libraryEditorBusy || !libraryEditorTitle.trim() || !libraryEditorArtist.trim(),
                }, libraryEditorBusy ? t('library.edit.saving') : t('library.edit.save')))))
        }

        libraryNode = h('section', {
          className: 'sp-chat sp-library', role: 'dialog', 'aria-label': t('library.title'),
          style: { left: `${chatPos.x}px`, top: `${chatPos.y}px` },
          onPointerDown: (event) => event.stopPropagation(),
        },
          h('div', { className: 'sp-chat-head' },
            h('span', { className: 'sp-chat-avatar sp-library-avatar', 'aria-hidden': true }, h(IconMusic, { size: 19 })),
            h('div', { className: 'sp-chat-heading' },
              h('strong', { className: 'sp-chat-title' }, t('library.title')),
              h('span', { className: 'sp-chat-sub' }, t('library.subtitle'))),
            h('button', {
              ref: libraryCloseRef, type: 'button', className: 'sp-chat-close',
              title: t('library.close'), 'aria-label': t('library.close'), onClick: closeLibrary,
            }, h(IconClose, { size: 16 }))),
          h('div', { className: 'sp-library-toolbar' },
            h('button', {
              type: 'button', className: 'sp-library-import', disabled: libraryBusy,
              onClick: () => { if (libraryInputRef.current) libraryInputRef.current.click() },
            }, h('span', { className: 'sp-library-plus', 'aria-hidden': true }, '+'), h('span', null, t('library.import'))),
            h('input', {
              ref: libraryInputRef, type: 'file', className: 'sp-library-file', accept: MUSIC_ACCEPT,
              multiple: true, tabIndex: -1, 'aria-hidden': 'true', onChange: handleLibraryFiles,
            }),
            libraryTracks.length > 0 ? h('span', { className: 'sp-library-count' }, `${libraryTracks.length} ${t('library.trackCount')}`) : null),
          libraryProgress ? h('div', { className: 'sp-library-progress', role: 'status' },
            `${t('library.importProgress')} ${libraryProgress}`) : null,
          libraryError ? h('div', { className: 'sp-library-error', role: 'alert' }, libraryError) : null,
          libraryNotice ? h('div', { className: 'sp-library-notice', role: 'status' }, libraryNotice) : null,
          libraryPlayerNode,
          h('div', { className: 'sp-library-body' }, libraryBodyNode),
          h('div', { className: 'sp-library-foot' },
            h('span', null, t('library.foot')),
            libraryDirectory ? h('span', { className: 'sp-library-path', title: libraryDirectory },
              `${t('library.location')}${libraryDirectory}`) : null),
          libraryEditorNode)
      }

      let songSelectNode = null
      if (playMode && rhythmView === null && !prefs.collapsed) {
        const selectedTrack = libraryTracks.find((track) => track.id === selectedSongId) || null
        const selectedChart = selectedTrack ? selectedTrack.chart : null
        const selectedRecord = selectedTrack ? rhythmScores[selectedTrack.id] : null
        const speed = clampRhythmSpeed(prefs.rhythmSpeed)
        const offsetMs = clampRhythmOffset(prefs.rhythmOffsetMs)
        let songListBody
        if (libraryLoading && !libraryLoaded && libraryTracks.length === 0) {
          songListBody = h('div', { className: 'sp-rhythm-empty' },
            h('span', { className: 'sp-library-spinner', 'aria-hidden': true }), t('rhythm.loading'))
        } else if (libraryTracks.length === 0) {
          songListBody = h('div', { className: 'sp-rhythm-empty' },
            h('div', { className: 'sp-rhythm-empty-icon', 'aria-hidden': true }, h(IconMusic, { size: 28 })),
            h('strong', null, t('rhythm.emptyTitle')),
            h('span', null, libraryError || t('rhythm.emptyHint')))
        } else {
          songListBody = h('div', { className: 'sp-rhythm-songs', role: 'listbox', 'aria-label': t('rhythm.songList') },
            libraryTracks.map((track) => {
              const chart = track.chart
              const record = rhythmScores[track.id]
              const selected = track.id === selectedSongId
              const title = String(track.name || '').replace(/\.[^.]+$/, '')
              return h('button', {
                key: track.id, type: 'button', role: 'option', 'aria-selected': selected ? 'true' : 'false',
                className: `sp-rhythm-song${selected ? ' is-selected' : ''}${chart ? '' : ' is-no-chart'}`,
                onClick: () => { setSelectedSongId(track.id); setRhythmError('') },
              },
                h('span', { className: 'sp-rhythm-song-icon', 'aria-hidden': true }, h(IconMusic, { size: 18 })),
                h('span', { className: 'sp-rhythm-song-info' },
                  h('strong', { className: 'sp-rhythm-song-name', title: track.name }, title),
                  chart
                    ? null
                    : h('span', { className: 'sp-rhythm-song-tags' },
                      h('span', { className: 'sp-rhythm-tag sp-rhythm-tag-none' }, t('rhythm.noChart'))),
                  record
                    ? h('span', { className: 'sp-rhythm-best' }, `${t('rhythm.best')} ${record.rating} · ${formatRhythmScore(record.score)}`)
                    : null),
                chart ? h('span', { className: 'sp-rhythm-song-level', 'aria-hidden': true }, String(chart.level)) : null)
            }))
        }
        songSelectNode = h(React.Fragment, null,
          h('div', { className: 'sp-rhythm-scrim', onClick: endPlay }),
          h('section', {
            className: 'sp-rhythm-select', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('rhythm.selectTitle'),
            onPointerDown: (event) => event.stopPropagation(),
          },
            h('header', { className: 'sp-rhythm-select-head' },
              h('span', { className: 'sp-rhythm-select-badge', 'aria-hidden': true }, h(IconMusic, { size: 24 })),
              h('button', {
                type: 'button', className: 'sp-rhythm-close', title: t('rhythm.close'), 'aria-label': t('rhythm.close'), onClick: endPlay,
              }, h(IconClose, { size: 18 }))),
            h('div', { className: 'sp-rhythm-select-body' },
              h('div', { className: 'sp-rhythm-song-pane' }, songListBody),
              h('aside', { className: 'sp-rhythm-side' },
                h('div', { className: 'sp-rhythm-selected' },
                  h('strong', { className: 'sp-rhythm-selected-name', title: selectedTrack ? selectedTrack.name : '' },
                    selectedTrack ? String(selectedTrack.name || '').replace(/\.[^.]+$/, '') : t('rhythm.noneSelected')),
                  selectedTrack
                    ? h(React.Fragment, null,
                      h('span', { className: 'sp-rhythm-selected-meta' },
                        selectedChart ? `Lv.${selectedChart.level}` : t('rhythm.noChart')),
                      selectedRecord
                        ? h('span', { className: 'sp-rhythm-selected-best' }, `${t('rhythm.best')} ${selectedRecord.rating} · ${formatRhythmScore(selectedRecord.score)}`)
                        : null)
                    : null),
                h('button', {
                  type: 'button', className: 'sp-rhythm-settings-toggle',
                  'aria-label': t('rhythm.settings'), 'aria-expanded': rhythmSettingsOpen ? 'true' : 'false',
                  onClick: () => setRhythmSettingsOpen((open) => !open),
                }, h('span', { 'aria-hidden': 'true' }, '⚙')),
                rhythmSettingsOpen ? h('div', { className: 'sp-rhythm-settings-panel' },
                  h('div', { className: 'sp-rhythm-speed' },
                    h('div', { className: 'sp-rhythm-speed-row' },
                      h('label', { htmlFor: 'sp-rhythm-speed' }, t('rhythm.speed')),
                      h('strong', null, speed.toFixed(1))),
                    h('input', {
                      id: 'sp-rhythm-speed', type: 'range', className: 'sp-rhythm-range', min: 1, max: 6.5, step: 0.1,
                      value: speed, 'aria-label': t('rhythm.speed'),
                      onChange: (event) => setPrefs((prev) => ({ ...prev, rhythmSpeed: clampRhythmSpeed(event.target.value) })),
                    }),
                    h('div', { className: 'sp-rhythm-fall' }, `${t('rhythm.fallTime')} ${rhythmFallSeconds(speed).toFixed(2)} s`)),
                  h('div', { className: 'sp-rhythm-speed sp-rhythm-offset' },
                    h('div', { className: 'sp-rhythm-speed-row' },
                      h('label', { htmlFor: 'sp-rhythm-offset' }, t('rhythm.offset')),
                      h('strong', null, formatRhythmOffset(offsetMs))),
                    h('input', {
                      id: 'sp-rhythm-offset', type: 'range', className: 'sp-rhythm-range', min: -RHYTHM_OFFSET_LIMIT,
                      max: RHYTHM_OFFSET_LIMIT, step: 5, value: offsetMs, 'aria-label': t('rhythm.offset'),
                      onChange: (event) => setPrefs((prev) => ({ ...prev, rhythmOffsetMs: clampRhythmOffset(event.target.value) })),
                    }),
                    h('div', { className: 'sp-rhythm-offset-row' },
                      h('span', null, t('rhythm.offsetHint')),
                      offsetMs !== 0
                        ? h('button', {
                          type: 'button', className: 'sp-rhythm-offset-reset',
                          onClick: () => setPrefs((prev) => ({ ...prev, rhythmOffsetMs: 0 })),
                        }, t('rhythm.offsetReset'))
                        : null))) : null,
                rhythmError ? h('div', { className: 'sp-rhythm-error', role: 'alert' }, rhythmError) : null,
                h('button', {
                  type: 'button', className: 'sp-rhythm-start',
                  disabled: rhythmStarting || !selectedTrack || !selectedChart || libraryLoading,
                  onClick: startRhythmGame,
                }, h(IconPlay, { size: 17 }), h('span', null, rhythmStarting ? t('rhythm.loadingChart') : t('rhythm.start'))),
                h('button', { type: 'button', className: 'sp-rhythm-back', onClick: endPlay }, t('rhythm.backToPet'))))))
      }

      let rhythmNodeFresh = null
      if (rhythmView) {
        let rhythmHeight = Math.min(820, Math.max(300, viewport.h - 72))
        let rhythmWidth = rhythmHeight * 1152 / 2047
        if (rhythmWidth > viewport.w - 24) {
          rhythmWidth = Math.max(220, viewport.w - 24)
          rhythmHeight = rhythmWidth * 2047 / 1152
        }
        const hudTop = Math.max(8, Math.round((viewport.h - rhythmHeight) / 2) - 54)
        const keyNodes = RHYTHM_KEY_LABELS.map((label, lane) => h('span', {
          key: label, ref: (el) => { rhythmKeyRefs.current[lane] = el }, className: 'sp-rhythm-key',
          style: { left: `${RHYTHM_LANE_X[lane] * 100}%` },
        }, label))
        const pauseAction = (kind, src, label, onClick) => h('button', {
          key: kind, type: 'button', className: 'sp-rhythm-action', 'aria-label': label, onClick,
        }, h('img', { src, alt: '', draggable: false, 'aria-hidden': true }))
        let overlayNode = null
        if (rhythmView.status === 'paused') {
          overlayNode = h('div', { className: 'sp-rhythm-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('rhythm.paused') },
            h('div', { className: 'sp-rhythm-pause-card' },
              h('div', { className: 'sp-rhythm-actions' },
                pauseAction('resume', RHYTHM_CONTINUE_URL, t('rhythm.resume'), resumeRhythm),
                pauseAction('retry', RHYTHM_RETRY_URL, t('rhythm.restart'), restartRhythm),
                pauseAction('exit', RHYTHM_EXIT_URL, t('rhythm.exitToSelect'), exitRhythmToSelect))))
        } else if (rhythmView.status === 'result' && rhythmRef.current && rhythmRef.current.result) {
          const result = rhythmRef.current.result
          const stat = (kind, label) => h('div', { className: `sp-rhythm-stat is-${kind}` },
            h('span', { className: 'sp-rhythm-stat-label' }, label),
            h('strong', { className: 'sp-rhythm-stat-value' }, String(result.counts[kind])))
          const resultAction = (kind, label, onClick) => h('button', {
            key: kind, type: 'button', className: `sp-rhythm-result-btn is-${kind}`, onClick,
          }, label)
          overlayNode = h('div', { className: 'sp-rhythm-overlay sp-rhythm-result-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('rhythm.resultTitle') },
            h('div', { className: 'sp-rhythm-result-card' },
              h('span', { className: 'sp-rhythm-eyebrow' }, t('rhythm.resultTitle')),
              h('strong', { className: 'sp-rhythm-rating', 'data-rating': result.rating }, result.rating),
              h('div', { className: 'sp-rhythm-result-score' }, formatRhythmScore(result.score)),
              h('div', { className: 'sp-rhythm-result-best' },
                result.isNewBest ? t('rhythm.newBest') : `${t('rhythm.best')} · ${formatRhythmScore(Math.max(result.score, result.previousBest || 0))}`),
              h('div', { className: 'sp-rhythm-stats' },
                stat('critical', t('rhythm.judgeCritical')), stat('perfect', t('rhythm.judgePerfect')),
                stat('far', t('rhythm.judgeFar')), stat('lost', t('rhythm.judgeLost'))),
              h('div', { className: 'sp-rhythm-result-meta' }, `${t('rhythm.maxCombo')} ${result.maxCombo} / ${result.total}`),
              h('div', { className: 'sp-rhythm-result-actions' },
                resultAction('retry', t('rhythm.restart'), restartRhythm),
                resultAction('select', t('rhythm.backToSelect'), exitRhythmToSelect),
                resultAction('exit', t('rhythm.exit'), endPlay))))
        }
        rhythmNodeFresh = h(React.Fragment, null,
          h('div', { className: `sp-rhythm-play${rhythmView.status === 'paused' ? ' is-paused' : ''}` },
            h('div', { className: 'sp-rhythm-scrim sp-rhythm-scrim-game' }),
            h('div', { className: 'sp-rhythm-hud', style: { top: `${hudTop}px` } },
              h('div', { className: 'sp-rhythm-hud-box' },
                h('span', { className: 'sp-rhythm-hud-label' }, t('rhythm.score')),
                h('strong', { ref: rhythmScoreRef }, '0')),
              h('div', { className: 'sp-rhythm-hud-box' },
                h('span', { className: 'sp-rhythm-hud-label' }, t('rhythm.combo')),
                h('strong', { ref: rhythmComboRef }, '0')),
              h('span', { className: 'sp-rhythm-pause-tip' }, t('rhythm.pauseTip')),
              h('span', { className: 'sp-rhythm-fps', ref: rhythmFpsRef, 'aria-hidden': 'true' }, '-- FPS')),
            h('div', { className: 'sp-rhythm-field', ref: rhythmFieldRef, style: { width: `${rhythmWidth}px`, height: `${rhythmHeight}px` } },
              h('img', {
                className: 'sp-rhythm-track', src: RHYTHM_TRACK_URL, alt: '', draggable: false, 'aria-hidden': 'true',
                onDragStart: (event) => event.preventDefault(),
              }),
              h('div', { className: 'sp-rhythm-hit-zone', 'aria-hidden': 'true' }),
              h('div', { className: 'sp-rhythm-notes', ref: rhythmNotesLayerRef, 'aria-hidden': 'true' }),
              h('div', { className: 'sp-rhythm-fx', ref: rhythmFxLayerRef, 'aria-hidden': 'true' }),
              h('div', { className: 'sp-rhythm-judgement', ref: rhythmJudgeRef, 'aria-live': 'polite', 'aria-atomic': 'true' }),
              h('div', { className: 'sp-rhythm-keys', 'aria-hidden': 'true' }, keyNodes)),
            overlayNode))
      }

      // The heavy rhythm subtree only changes on start/pause/resume/result or
      // viewport resize. Reusing the same element lets React bail out during
      // the Host's 380 ms state polls instead of reconciling the game every time.
      const rhythmNode = React.useMemo(() => rhythmNodeFresh, [rhythmView, viewport.w, viewport.h, t])
      const libraryAudioNode = h('audio', {
        ref: libraryAudioRef, preload: 'metadata', 'aria-hidden': 'true',
        onPlay: () => { setLibraryPlayerPlaying(true); setLibraryPlayerError('') },
        onPlaying: () => { setLibraryPlayerPlaying(true); setLibraryPlayerLoading(false) },
        onPause: () => { setLibraryPlayerPlaying(false); setLibraryPlayerLoading(false) },
        onWaiting: () => { if (libraryPlayerTrackIdRef.current) setLibraryPlayerLoading(true) },
        onCanPlay: () => { if (libraryPlayerTrackIdRef.current) setLibraryPlayerLoading(false) },
        onLoadedMetadata: (event) => {
          const value = Number(event.currentTarget.duration)
          if (Number.isFinite(value) && value > 0) setLibraryPlayerDuration(value)
        },
        onDurationChange: (event) => {
          const value = Number(event.currentTarget.duration)
          if (Number.isFinite(value) && value > 0) setLibraryPlayerDuration(value)
        },
        onTimeUpdate: (event) => {
          const value = Number(event.currentTarget.currentTime)
          if (!Number.isFinite(value) || !libraryPlayerTrackIdRef.current) return
          const pending = librarySeekPendingRef.current
          if (pending && Date.now() <= pending.until && Math.abs(value - pending.position) > 0.35) return
          if (pending) librarySeekPendingRef.current = null
          setLibraryPlayerPosition(value)
        },
        onSeeked: (event) => {
          const value = Number(event.currentTarget.currentTime)
          if (!Number.isFinite(value) || !libraryPlayerTrackIdRef.current) return
          librarySeekPendingRef.current = null
          setLibraryPlayerPosition(value)
        },
        onEnded: handleLibraryAudioEnded,
        onError: handleLibraryAudioError,
      })

      // All React hooks above this point run unconditionally. Returning the
      // nook-only layer here keeps the nest visible while hiding just the pet.
      if (prefs.collapsed === true) {
        return h(React.Fragment, null,
          h('style', null, CSS),
          libraryAudioNode,
          h('div', { className: 'sp-layer' },
            h('div', { className: 'sp-sr-only', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, activityText),
            nookNode,
            nookMenuNode,
          ),
        )
      }


      const feedCatcherNode = feedStage === 'placing' ? h('div', {
        key: 'feed-catcher', className: 'sp-feed-catcher', 'aria-hidden': true,
        onPointerMove: (event) => setFeedPointer({ x: event.clientX, y: event.clientY }),
        onPointerLeave: () => setFeedPointer(null),
        onPointerDown: (event) => {
          event.preventDefault()
          if (event.button === 0 || event.pointerType === 'touch') placeFeedTreat(event.clientX, event.clientY)
          else if (event.button === 2) cancelFeeding(true)
        },
        onContextMenu: (event) => { event.preventDefault(); event.stopPropagation() },
        onDragStart: (event) => event.preventDefault(),
      }) : null
      const feedCursorNode = feedStage === 'placing' && feedPointer ? h('img', {
        key: 'feed-cursor', className: 'sp-feed-cursor', src: TREAT_URL, alt: '', draggable: false,
        style: { left: `${feedPointer.x}px`, top: `${feedPointer.y}px` },
        onDragStart: (event) => event.preventDefault(),
      }) : null
      const feedTreatNode = feedStage === 'moving' && feedTreat ? h('img', {
        key: 'feed-treat', className: 'sp-feed-treat', src: TREAT_URL, alt: '', draggable: false,
        style: { left: `${feedTreat.x}px`, top: `${feedTreat.y}px` },
        onDragStart: (event) => event.preventDefault(),
      }) : null
      const feedHintNode = feedStage === 'placing' ? h('div', { className: 'sp-feed-hint', role: 'status' }, t('feed.placeHint')) : null

      return h(React.Fragment, null,
        h('style', null, CSS),
        h('div', { className: 'sp-layer' },
          h('div', { className: 'sp-sr-only', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, activityText),
          feedTreatNode,
          feedCatcherNode,
          nookNode,
          libraryAudioNode,
          h('div', { className: rootClass, style: { left: `${left + (feedWalk ? feedWalk.dx : 0) + (nookWalk ? nookWalk.dx : 0)}px`, top: `${top + (feedWalk ? feedWalk.dy : 0) + (nookWalk ? nookWalk.dy : 0)}px`, width: `${width}px`, height: `${height}px` } },
            bubbleNode,
            activity,
            gestureNode,
            cloneLayer,
            extraClones > 0 ? h('div', {
              className: 'sp-clone-more',
              style: onLeft
                ? { right: '-6px', bottom: `${Math.round(height * 0.18)}px` }
                : { left: '-6px', bottom: `${Math.round(height * 0.18)}px` },
            }, `+${extraClones}`) : null,
            h('span', { className: 'sp-spark sp-spark-1', 'aria-hidden': true }, h(IconSparkle, { size: 16 })),
            h('span', { className: 'sp-spark sp-spark-2', 'aria-hidden': true }, h(IconSparkle, { size: 13 })),
            h('span', { className: 'sp-spark sp-spark-3', 'aria-hidden': true }, h(IconSparkle, { size: 10 })),
            h('div', { className: 'sp-steam', 'aria-hidden': true }, h('span'), h('span'), h('span')),
            h('div', {
              ref: rigRef, className: rigClass, role: 'button', tabIndex: 0,
              'aria-label': t('pet.aria'),
              title: t('pet.title'),
              style: { '--sp-tilt': `${dragTilt.toFixed(2)}deg` },
              onPointerDown, onPointerMove, onPointerUp, onPointerCancel,
              onKeyDown,
              onContextMenu: (event) => { event.preventDefault(); event.stopPropagation(); openMenuAt(event.clientX, event.clientY) },
              onDragStart: (event) => event.preventDefault(),
            },
              h('div', { className: 'sp-hit sp-hit-head', 'aria-hidden': true }),
              h('div', { className: 'sp-hit sp-hit-body', 'aria-hidden': true }),
              h('div', { className: 'sp-hit sp-hit-legs', 'aria-hidden': true }),
            h('div', {
              key: reaction ? `react-${reaction.id}` : 'react-idle',
              className: `sp-reaction${reactionClass}`,
                onAnimationEnd: (event) => { if (event.target === event.currentTarget) setReaction(null) },
              },
                h('div', { className: 'sp-sway' },
                  h('div', { className: 'sp-bob' },
                    h('div', { className: 'sp-breath' },
                      nookReturning && runReady
                        ? h('img', { key: `nook-run-art-${nookRunDir}`, className: 'sp-art sp-art-run', src: nookRunDir === 'left' ? RUN_LEFT_URL : RUN_RIGHT_URL, alt: '', draggable: false, onError: () => setRunReady(false) })
                        : feedStage === 'moving' && runReady
                        ? h('img', { key: `run-art-${feedRunDir}`, className: 'sp-art sp-art-run', src: feedRunDir === 'left' ? RUN_LEFT_URL : RUN_RIGHT_URL, alt: '', draggable: false, onError: () => setRunReady(false) })
                        : feedStage === 'eating' && hugReady
                        ? h('img', { key: 'hug-art', className: 'sp-art sp-art-hug', src: HUG_URL, alt: '', draggable: false, onError: () => setHugReady(false) })
                        : mode === 'play' && playReady
                        ? h('img', { key: 'play-art', className: 'sp-art sp-art-play', src: PLAY_URL, alt: '', draggable: false, onError: () => setPlayReady(false) })
                        : mode === 'music' && !musicFailed
                        ? h('img', { key: 'music-art', className: 'sp-art sp-art-music', src: MUSIC_URL, alt: '', draggable: false, onError: () => { setMusicReady(false); setMusicFailed(true) } })
                        : earsReady ? [
                          h('img', {
                            key: 'ear-base', className: 'sp-art sp-art-base', src: EAR_BASE_URL,
                            alt: '', draggable: false, onError: () => setEarsReady(false),
                          }),
                          h('img', {
                            key: 'ear-left', className: 'sp-art sp-ear sp-ear-left', src: EAR_LEFT_URL,
                            alt: '', draggable: false, onError: () => setEarsReady(false),
                          }),
                          h('img', {
                            key: 'ear-right', className: 'sp-art sp-ear sp-ear-right', src: EAR_RIGHT_URL,
                            alt: '', draggable: false, onError: () => setEarsReady(false),
                          }),
                        ] : h('img', { key: 'rest-art', className: 'sp-art', src: ART_URL, alt: '', draggable: false, onError: onArtError })))))
            ),
            h('button', {
              type: 'button', className: 'sp-menu-btn', title: t('menu.label'), 'aria-label': t('menu.label'),
              'aria-haspopup': 'menu', 'aria-expanded': menu ? 'true' : 'false',
              onClick: (event) => {
                const rect = event.currentTarget.getBoundingClientRect()
                openMenuAt(rect.right - 206, rect.bottom - 400)
              },
            }, h(IconEllipsis, { size: 18 })),
            particleNodes,
          ),
          feedCursorNode,
          feedHintNode,
          chatNode,
          libraryNode,
          songSelectNode,
          rhythmNode,
          menuNode,
          nookMenuNode,
        ),
      )
    }

    // ---------------------------------------------------------------------
    // Client plugin entry
    // ---------------------------------------------------------------------
    return {
      name: 'star-pet',
      inject: ['slots', 'locale', 'uiSession.sessionStatus'],
      // Exposed for offline unit tests; the Host only reads name/inject/apply.
      chat: {
        replyToMessage, extractChatName, cleanChatMessages, ensureAdverbCatchphrase, isValidApiBaseUrl,
        chatMemoryOnly, parseChatCommand, normalizeOpenTarget, searchPageUrl, chooseFeedRunDir, isChatEasterEgg,
      },
      music: { formatMusicSize, formatPlaybackTime, normalizeLibraryPlayerMode, LIBRARY_PLAYER_MODES, LIBRARY_PLAYER_PREFS_KEY },
      rhythm: {
        clampRhythmSpeed, clampRhythmOffset, formatRhythmOffset, rhythmFallSeconds, rhythmJudgement, rhythmRating, computeRhythmScore,
        formatRhythmScore, normalizeRhythmChart, createRhythmEngine, loadRhythmScores, saveRhythmScores,
        RHYTHM_SCORES_KEY, RHYTHM_DEFAULT_SPEED, RHYTHM_OFFSET_LIMIT, RHYTHM_LANE_X,
      },
      apply(ctx) {
        const t = ctx.locale.bind(NS)
        ctx.effect(() => ctx.locale.register(NS, 'zh', ZH), 'star-pet: zh strings')
        ctx.effect(() => ctx.locale.register(NS, 'en', EN), 'star-pet: en strings')
        const Entry = function StarPetEntry(props) { return h(StarPet, Object.assign({}, props, { t })) }
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'star-pet', order: -10,
        }, Entry))
      },
    }
  },
})
