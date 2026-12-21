import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { isJqmgFilename, MAX_JQMG_BYTES } from './music-library.js'

const PLUGIN_DIR = fileURLToPath(new URL('.', import.meta.url))

function clampNumber(value, min, max, fallback) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(max, Math.max(min, number))
}

function escapeForInlineScript(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')
}

function imageDataUrl(pluginDir, filename) {
  const bytes = readFileSync(join(pluginDir, 'assets', filename))
  const mime = filename.endsWith('.png') ? 'image/png' : 'image/webp'
  return `data:${mime};base64,${bytes.toString('base64')}`
}

export function ratingForRhythmScore(score) {
  if (score >= 9900000) return 'EX+'
  if (score >= 9800000) return 'EX'
  if (score >= 9500000) return 'AA'
  if (score >= 9200000) return 'A'
  if (score >= 8900000) return 'B'
  if (score >= 8400000) return 'C'
  return 'D'
}

export function buildRhythmWindowHtml({ pluginDir = PLUGIN_DIR, tracks = [], initialTrackId = null, speed, offsetMs, trackSize, backgroundOpacity, resultUrl = '', chartImportUrl = '', chartFolderUrl = '' }) {
  const template = readFileSync(join(pluginDir, 'rhythm-window.html'), 'utf8')
  const script = readFileSync(join(pluginDir, 'rhythm-window.js'), 'utf8')
  // The optional 4K↔6K gameplay is a core runtime module, inlined before the
  // window controller so every song can opt in through chart metadata alone.
  const sixLaneCore = readFileSync(join(pluginDir, 'rhythm-six-lane.cjs'), 'utf8')
  const pickerSortCore = readFileSync(join(pluginDir, 'rhythm-picker-sort.cjs'), 'utf8')
  const flowSpeedCore = readFileSync(join(pluginDir, 'rhythm-flow.cjs'), 'utf8')
  const rhythmIcon = imageDataUrl(pluginDir, 'star-pet-rhythm-icon.png')
  const windowTracks = (Array.isArray(tracks) ? tracks : []).map((track) => {
    const sourceCharts = Array.isArray(track.charts) ? track.charts : (track.chart ? [{ chart: track.chart, best: track.best }] : [])
    const charts = sourceCharts.filter((entry) => entry && entry.chart).map((entry) => {
      const score = entry.best && Number.isFinite(Number(entry.best.score)) ? Math.round(Number(entry.best.score)) : null
      const chart = { ...entry.chart, difficulty: String(entry.chart.difficulty || 'ABY').toUpperCase() }
      return {
        chart,
        best: score === null ? null : { score, rating: String(entry.best.rating || ratingForRhythmScore(score)) },
      }
    })
    return {
      id: String(track.id || ''),
      name: String(track.name || track.title || ''),
      title: String(track.title || track.name || '').replace(/\.[^.]+$/, ''),
      audioUrl: String(track.audioUrl || ''),
      jacket: typeof track.jacket === 'string' && /^data:image\/(?:webp|png|jpeg);base64,/.test(track.jacket) ? track.jacket : '',
      charts,
    }
  })
  const data = {
    tracks: windowTracks,
    initialTrackId: initialTrackId || null,
    speed: clampNumber(speed, 1, 6.5, 5),
    offsetMs: clampNumber(offsetMs, -200, 200, 0),
    trackSize: clampNumber(trackSize, 1, 10, 6.3),
    backgroundOpacity: clampNumber(backgroundOpacity, 0, 100, 100),
    resultUrl: String(resultUrl || ''),
    chartImportUrl: String(chartImportUrl || ''),
    chartFolderUrl: String(chartFolderUrl || ''),
    assets: {
      icon: rhythmIcon,
      wallpaper: imageDataUrl(pluginDir, 'star-pet-rhythm-wallpaper.webp'),
      track: imageDataUrl(pluginDir, 'star-pet-rhythm-track.webp'),
      track6k: imageDataUrl(pluginDir, 'star-pet-rhythm-track-6k.webp'),
      tap: imageDataUrl(pluginDir, 'star-pet-rhythm-tap.webp'),
      hold: imageDataUrl(pluginDir, 'star-pet-rhythm-hold.webp'),
      comboDigits: Array.from({ length: 10 }, (_, digit) => imageDataUrl(pluginDir, `star-pet-rhythm-combo-${digit}.webp`)),
      scoreboard: imageDataUrl(pluginDir, 'star-pet-rhythm-scoreboard.webp'),
      continue: imageDataUrl(pluginDir, 'star-pet-rhythm-continue.webp'),
      retry: imageDataUrl(pluginDir, 'star-pet-rhythm-retry.webp'),
      exit: imageDataUrl(pluginDir, 'star-pet-rhythm-exit.webp'),
      pet: imageDataUrl(pluginDir, 'star-pet-play.webp'),
      resultFrame: imageDataUrl(pluginDir, 'star-pet-rhythm-result.webp'),
      petCheer: imageDataUrl(pluginDir, 'star-pet.webp'),
    },
  }
  return template
    .replace('__ICON__', rhythmIcon)
    .replace('__DATA__', escapeForInlineScript(data))
    // Explicit semicolon: the core ends with an IIFE and the controller starts
    // with another IIFE in parentheses. Without this boundary ASI would treat
    // the controller as arguments to the core's return value (undefined).
    .replace('__SCRIPT__', `${sixLaneCore}\n;\n${pickerSortCore}\n;\n${flowSpeedCore}\n;\n${script}`)
}

export function findRhythmBrowser(env = process.env) {
  const candidates = [
    env.DSH_RHYTHM_BROWSER,
    env['ProgramFiles(x86)'] && join(env['ProgramFiles(x86)'], 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    env.ProgramFiles && join(env.ProgramFiles, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    env.LOCALAPPDATA && join(env.LOCALAPPDATA, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    env.ProgramFiles && join(env.ProgramFiles, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    env['ProgramFiles(x86)'] && join(env['ProgramFiles(x86)'], 'Google', 'Chrome', 'Application', 'chrome.exe'),
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ]
  return candidates.find((candidate) => typeof candidate === 'string' && candidate && existsSync(candidate)) || null
}

/**
 * Builds a self-contained rhythm page and launches it in a dedicated app window.
 * Its renderer is independent from the DSH chat window, and background throttling
 * flags keep the animation loop running at full display refresh while focused
 * elsewhere. The generated file contains only the selected track, chart and art.
 */
export function createRhythmWindowLauncher({ music, pluginDir = PLUGIN_DIR, env = process.env, spawnImpl = spawn, taskbarIconSpawnImpl = spawnImpl === spawn ? spawn : null, openFolderImpl = null } = {}) {
  const home = env.DSH_HOME || join(homedir(), '.dsh')
  const outputDir = join(home, 'star-pet', 'rhythm-window')
  const scoresPath = join(outputDir, 'scores.json')
  let resultServer = null
  let resultPort = 0
  let resultToken = ''
  let serverStarting = null

  function readScores() {
    try {
      const parsed = JSON.parse(readFileSync(scoresPath, 'utf8'))
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
      const scores = {}
      for (const [storedKey, value] of Object.entries(parsed)) {
        if (!value || typeof value !== 'object') continue
        let key = ''
        const separator = storedKey.lastIndexOf(':')
        if (separator > 0) {
          const id = storedKey.slice(0, separator)
          const difficulty = storedKey.slice(separator + 1).toUpperCase()
          if (/^[a-z0-9-]{4,100}$/.test(id) && /^[A-Z0-9_-]{2,16}$/.test(difficulty)) key = `${id}:${difficulty}`
        } else if (/^[a-z0-9-]{4,100}$/.test(storedKey)) {
          // v4.4-v4.6 stored one score per song. That score was earned on the
          // original 10.1 chart, now named ABY, so migrate it to that slot only.
          key = `${storedKey}:ABY`
        }
        if (!key) continue
        const score = Number(value.score)
        if (!Number.isFinite(score)) continue
        const rounded = Math.max(0, Math.round(score))
        const entry = { score: rounded, rating: String(value.rating || ratingForRhythmScore(rounded)) }
        if (!scores[key] || rounded > scores[key].score) scores[key] = entry
      }
      return scores
    } catch (error) { return {} }
  }

  function writeScores(scores) {
    mkdirSync(outputDir, { recursive: true })
    const temp = `${scoresPath}.tmp-${process.pid}`
    writeFileSync(temp, JSON.stringify(scores, null, 2) + '\n', 'utf8')
    renameSync(temp, scoresPath)
  }

  function saveResult(trackId, difficulty, rawScore) {
    const score = Number(rawScore)
    if (!Number.isSafeInteger(score) || score < 0 || score > 20000000) throw new Error('bad_score')
    if (typeof difficulty !== 'string' || !/^[A-Z0-9_-]{2,16}$/.test(difficulty)) throw new Error('bad_difficulty')
    const key = `${trackId}:${difficulty}`
    const scores = readScores()
    const previous = scores[key] || null
    if (previous && previous.score >= score) return { score: previous.score, rating: previous.rating, updated: false }
    const entry = { score, rating: ratingForRhythmScore(score) }
    scores[key] = entry
    writeScores(scores)
    return { ...entry, updated: true }
  }

  const CHART_IMPORT_ERROR_STATUS = {
    unsupported_chart_type: 415, too_large: 413, bad_json: 400, bad_format: 400,
    bad_track: 400, missing_title: 400, missing_artist: 400, bad_difficulty: 400,
    bad_chart: 400, duplicate_difficulty: 400, too_many_difficulties: 400, bad_jacket: 400,
    song_stamp_mismatch: 400, legacy_single_chart: 400,
    unknown_track: 404, write_failed: 500,
  }

  function sendLocalJson(res, status, payload) {
    res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' })
    res.end(JSON.stringify(payload))
  }

  function readBridgeBody(req, limit) {
    return new Promise((resolve, reject) => {
      let total = 0
      let overflow = false
      const chunks = []
      req.on('data', (chunk) => {
        total += chunk.length
        if (total > limit) { overflow = true; chunks.length = 0 }
        else if (!overflow) chunks.push(chunk)
      })
      req.on('end', () => {
        if (overflow) { const error = new Error('too_large'); error.code = 'too_large'; reject(error); return }
        resolve(Buffer.concat(chunks).toString('utf8'))
      })
      req.on('error', () => reject(new Error('bad_request')))
    })
  }

  async function openChartFolder(directory) {
    if (typeof openFolderImpl === 'function') { await openFolderImpl(directory); return }
    const command = process.platform === 'win32' ? 'explorer.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open'
    const child = spawn(command, [directory], { detached: true, stdio: 'ignore', windowsHide: false })
    if (typeof child.on === 'function') child.on('error', () => {})
    if (typeof child.unref === 'function') child.unref()
  }

  async function handleBridge(req, res) {
    // This server only listens on 127.0.0.1 with an unguessable per-run token.
    // The file:// game window uses it for local-only score/import/folder calls.
    res.setHeader('access-control-allow-origin', '*')
    res.setHeader('access-control-allow-methods', 'GET, POST, OPTIONS')
    res.setHeader('access-control-allow-headers', 'content-type')
    res.setHeader('cache-control', 'no-store')
    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return }
    let url
    try { url = new URL(req.url || '/', 'http://127.0.0.1') } catch (error) { sendLocalJson(res, 400, { ok: false, error: 'bad_request' }); return }
    if (url.searchParams.get('token') !== resultToken) { sendLocalJson(res, 403, { ok: false, error: 'forbidden' }); return }
    if (url.pathname === '/result') {
      if (req.method !== 'GET') { sendLocalJson(res, 405, { ok: false, error: 'method_not_allowed' }); return }
      try {
        const trackId = url.searchParams.get('trackId') || ''
        if (!/^[a-z0-9-]{4,100}$/.test(trackId)) throw new Error('bad_track')
        const difficulty = (url.searchParams.get('difficulty') || 'ABY').toUpperCase()
        const saved = saveResult(trackId, difficulty, url.searchParams.get('score'))
        sendLocalJson(res, 200, { ok: true, ...saved })
      } catch (error) { sendLocalJson(res, 400, { ok: false, error: 'bad_result' }) }
      return
    }
    if (url.pathname === '/chart/import') {
      if (req.method !== 'POST') { sendLocalJson(res, 405, { ok: false, error: 'method_not_allowed' }); return }
      const name = url.searchParams.get('name') || ''
      if (!isJqmgFilename(name)) { try { req.resume() } catch (error) { /* ignore */ }; sendLocalJson(res, 415, { ok: false, error: 'unsupported_chart_type' }); return }
      const declared = Number(req.headers?.['content-length'])
      if (Number.isFinite(declared) && declared > MAX_JQMG_BYTES) { try { req.resume() } catch (error) { /* ignore */ }; sendLocalJson(res, 413, { ok: false, error: 'too_large', maxBytes: MAX_JQMG_BYTES }); return }
      let text
      try { text = await readBridgeBody(req, MAX_JQMG_BYTES) } catch (error) { sendLocalJson(res, error.code === 'too_large' ? 413 : 400, { ok: false, error: error.code === 'too_large' ? 'too_large' : 'bad_request', maxBytes: MAX_JQMG_BYTES }); return }
      try {
        if (!music || typeof music.importChart !== 'function') throw Object.assign(new Error('unavailable'), { code: 'write_failed' })
        const imported = await music.importChart({ name, text })
        const scores = readScores()
        const bests = {}
        for (const chart of imported.charts) bests[chart.difficulty] = scores[`${imported.trackId}:${chart.difficulty}`] || null
        let audioUrl = ''
        try {
          const located = await music.locate(imported.trackId)
          if (located && located.path) audioUrl = pathToFileURL(located.path).href
        } catch (error) { audioUrl = '' }
        sendLocalJson(res, 200, { ok: true, trackId: imported.trackId, songStamp: imported.songStamp, title: imported.title, artist: imported.artist, jacket: imported.jacket || '', charts: imported.charts, filename: imported.filename, bests, audioUrl, hasEmbeddedAudio: Boolean(imported.audio) })
      } catch (error) {
        const code = error && typeof error.code === 'string' && Object.hasOwn(CHART_IMPORT_ERROR_STATUS, error.code) ? error.code : 'write_failed'
        sendLocalJson(res, CHART_IMPORT_ERROR_STATUS[code], { ok: false, error: code })
      }
      return
    }
    if (url.pathname === '/chart/folder') {
      if (req.method !== 'POST') { sendLocalJson(res, 405, { ok: false, error: 'method_not_allowed' }); return }
      const directory = typeof music?.chartsDirectory === 'string' && music.chartsDirectory ? music.chartsDirectory : (music?.directory ? join(music.directory, 'charts') : '')
      if (!directory) { sendLocalJson(res, 404, { ok: false, error: 'charts_unavailable' }); return }
      try { await openChartFolder(directory); sendLocalJson(res, 200, { ok: true, directory }) }
      catch (error) { sendLocalJson(res, 500, { ok: false, error: 'open_failed' }) }
      return
    }
    sendLocalJson(res, 404, { ok: false, error: 'not_found' })
  }

  function ensureResultServer() {
    if (resultServer && resultPort) return Promise.resolve({ port: resultPort, token: resultToken })
    if (serverStarting) return serverStarting
    resultToken = randomBytes(18).toString('hex')
    const server = createServer((req, res) => { handleBridge(req, res).catch(() => { try { if (!res.headersSent) sendLocalJson(res, 500, { ok: false, error: 'internal' }); else if (!res.writableEnded) res.end() } catch (ignored) { /* ignore */ } }) })
    resultServer = server
    serverStarting = new Promise((resolve, reject) => {
      const onError = (error) => {
        serverStarting = null
        if (resultServer === server) resultServer = null
        try { server.close() } catch (ignored) { /* ignore */ }
        reject(error)
      }
      server.once('error', onError)
      server.listen(0, '127.0.0.1', () => {
        server.off('error', onError)
        server.on('error', () => {})
        try {
          resultPort = server.address().port
          serverStarting = null
          resolve({ port: resultPort, token: resultToken })
        } catch (error) {
          serverStarting = null
          reject(error)
        }
      })
    })
    return serverStarting
  }

  async function launchRhythmWindow({ trackId, speed, offsetMs } = {}) {
    if (!music || typeof music.list !== 'function' || typeof music.readChart !== 'function' || typeof music.locate !== 'function') return { ok: false, error: 'music_unavailable' }
    if (trackId !== undefined && trackId !== null && trackId !== '' && (typeof trackId !== 'string' || !/^[a-z0-9-]{4,100}$/.test(trackId))) return { ok: false, error: 'bad_track' }
    const browser = findRhythmBrowser(env)
    if (!browser) return { ok: false, error: 'no_browser' }
    try {
      const listing = await music.list()
      const summaries = Array.isArray(listing && listing.tracks) ? listing.tracks : []
      const scores = readScores()
      const tracks = []
      for (const summary of summaries) {
        let locate = null
        let fullCharts = []
        try { locate = await music.locate(summary.id) } catch (error) { locate = null }
        try {
          if (typeof music.readCharts === 'function') fullCharts = await music.readCharts(summary.id)
          else if (Array.isArray(summary.charts) && summary.charts.length) {
            for (const chart of summary.charts) {
              const read = await music.readChart(summary.id, chart.difficulty)
              if (read) fullCharts.push(read)
            }
          } else if (summary.chart) {
            const read = await music.readChart(summary.id)
            if (read) fullCharts.push(read)
          }
        } catch (error) { fullCharts = [] }
        let jacket = ''
        try { if (typeof music.readJacket === 'function') jacket = await music.readJacket(summary.id) } catch (error) { jacket = '' }
        const titleChart = fullCharts.find((chart) => chart && chart.title)
        const charts = fullCharts.filter((chart) => chart && Array.isArray(chart.notes)).map((chart) => {
          const difficulty = String(chart.difficulty || 'ABY').toUpperCase()
          return { chart: { ...chart, difficulty }, best: scores[`${summary.id}:${difficulty}`] || null }
        })
        tracks.push({
          id: summary.id,
          name: summary.name,
          title: titleChart ? String(titleChart.title) : String(summary.name || '').replace(/\.[^.]+$/, ''),
          audioUrl: locate && locate.path ? pathToFileURL(locate.path).href : '',
          jacket,
          charts,
        })
      }
      const resultInfo = await ensureResultServer()
      mkdirSync(outputDir, { recursive: true })
      const htmlPath = join(outputDir, 'game.html')
      const bridgeBase = `http://127.0.0.1:${resultInfo.port}`
      const resultUrl = `${bridgeBase}/result?token=${resultInfo.token}`
      const chartImportUrl = `${bridgeBase}/chart/import?token=${resultInfo.token}`
      const chartFolderUrl = `${bridgeBase}/chart/folder?token=${resultInfo.token}`
      const html = buildRhythmWindowHtml({ pluginDir, tracks, initialTrackId: trackId || null, speed, offsetMs, resultUrl, chartImportUrl, chartFolderUrl })
      writeFileSync(htmlPath, html, 'utf8')
      const profileDir = join(outputDir, 'edge-profile')
      mkdirSync(profileDir, { recursive: true })
      const url = `${pathToFileURL(htmlPath).href}?v=${Date.now()}`
      const args = [
        `--app=${url}`,
        `--user-data-dir=${profileDir}`,
        '--window-size=960,1020',
        '--window-position=120,40',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-background-mode',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding',
        '--disable-extensions',
        '--disable-component-update',
        '--disable-sync',
        '--metrics-recording-only',
        '--no-service-autorun',
        '--password-store=basic',
        '--autoplay-policy=no-user-gesture-required',
        '--allow-file-access-from-files',
        '--lang=en-US',
        '--accept-lang=en-US',
        '--disable-features=msEdgeFirstRunExperience,msEdgeSidebarV2',
      ]
      const child = spawnImpl(browser, args, { detached: true, stdio: 'ignore', windowsHide: false })
      if (!child || !child.pid) return { ok: false, error: 'launch_failed' }
      if (typeof child.on === 'function') child.on('error', () => {})
      // A page favicon only reaches Chromium's title bar. On Windows the Edge
      // app window's taskbar button still uses the browser executable HICON,
      // so a tiny background helper sends our multi-resolution ICO through
      // WM_SETICON (ICON_BIG + ICON_SMALL) to the real rhythm HWND and keeps
      // those handles alive until that window closes. Tests injecting a fake
      // browser spawn do not start a real helper unless they inject their own
      // taskbarIconSpawnImpl.
      if (process.platform === 'win32' && typeof taskbarIconSpawnImpl === 'function') {
        try {
          const iconPath = join(pluginDir, 'assets', 'star-pet-rhythm-icon.ico')
          const iconHelperScript = join(pluginDir, 'rhythm-taskbar-icon.ps1')
          if (existsSync(iconPath) && existsSync(iconHelperScript)) {
            const systemRoot = env.SystemRoot || env.windir || env.WINDIR || 'C:\\Windows'
            const powerShellExe = join(systemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
            const helper = taskbarIconSpawnImpl(powerShellExe, [
              '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-File', iconHelperScript,
              '-BrowserPid', String(child.pid), '-IconPath', iconPath, '-WindowTitle', '一起去打歌', '-WaitSeconds', '24',
              '-LogPath', join(outputDir, 'taskbar-icon.log'),
            // Do not spawn this helper detached/with ignored stdio: Windows
            // PowerShell exits immediately without inherited pipe handles.
            // The long-lived DSH Host owns it; drain output and it stays alive
            // until the game window closes.
            ], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
            if (helper && typeof helper.on === 'function') helper.on('error', () => {})
            if (helper && helper.stdout && typeof helper.stdout.resume === 'function') helper.stdout.resume()
            if (helper && helper.stderr && typeof helper.stderr.resume === 'function') helper.stderr.resume()
            if (helper && typeof helper.unref === 'function') helper.unref()
          }
        } catch (error) { /* icon helper is optional; the game window still opens */ }
      }
      if (typeof child.unref === 'function') child.unref()
      return { ok: true, pid: child.pid, engine: 'edge-app-window', trackCount: tracks.length }
    } catch (error) {
      return { ok: false, error: 'launch_failed' }
    }
  }

  launchRhythmWindow.readScores = async () => readScores()
  launchRhythmWindow.dispose = () => {
    if (resultServer) { try { resultServer.close() } catch (error) { /* ignore */ } }
    resultServer = null
    resultPort = 0
    resultToken = ''
    serverStarting = null
  }
  return launchRhythmWindow
}
