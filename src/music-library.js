/**
 * Local, user-owned music library for star-pet.
 *
 * Audio bytes stay on this computer under DSH_HOME/star-pet/music. A tiny
 * library.json keeps the original names and generated ids; requests never
 * choose paths, and only known audio extensions are accepted. Playback is
 * intentionally left to the next UI step, but files are already stored and
 * seekable through the Host route.
 */
import { createWriteStream } from 'node:fs'
import { mkdir, readdir, readFile, rename, rm, stat, unlink, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { extname, join } from 'node:path'
import { createHash, randomBytes } from 'node:crypto'
import { Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'

export const MAX_MUSIC_BYTES = 100 * 1024 * 1024
export const MAX_MUSIC_TRACKS = 200
export const CHART_DIFFICULTY_ORDER = ['LUM', 'STE', 'ABY', 'BYD']

export const MUSIC_TYPES = new Map([
  ['.mp3', 'audio/mpeg'],
  ['.wav', 'audio/wav'],
  ['.wave', 'audio/wav'],
  ['.ogg', 'audio/ogg'],
  ['.oga', 'audio/ogg'],
  ['.opus', 'audio/ogg'],
  ['.m4a', 'audio/mp4'],
  ['.aac', 'audio/aac'],
  ['.flac', 'audio/flac'],
  ['.webm', 'audio/webm'],
  ['.weba', 'audio/webm'],
  ['.aif', 'audio/aiff'],
  ['.aiff', 'audio/aiff'],
  ['.wma', 'audio/x-ms-wma'],
])

export const JQMG_EXTENSION = '.jqmg'
export const JQMG_FORMAT = 'jqmg'
export const JQMG_FORMAT_VERSION = 2
// A bundle can carry the original compressed song (base64 adds ~33%). Keep
// enough room for one maximum-size library track plus cover/charts metadata.
export const MAX_JQMG_BYTES = 150 * 1024 * 1024
export const JQMG_MAX_DIFFICULTIES = 4
export const MAX_JQMG_JACKET_CHARS = 2_000_000
export const HOLD_MIN_DURATION_SEC = 0.001
export const HOLD_MAX_DURATION_SEC = 30
export const CHART_FLOW_SPEED_DEFAULT = 1
export const CHART_FLOW_SPEED_MAX = 16
export const CHART_FLOW_SPEED_NODE_LIMIT = 256
export const MAX_STORED_ARTWORK_BYTES = 1_500_000
const STORED_ARTWORK_TYPES = new Map([['webp', 'image/webp'], ['png', 'image/png'], ['jpg', 'image/jpeg']])

export class MusicLibraryError extends Error {
  constructor(code) {
    super(code)
    this.name = 'MusicLibraryError'
    this.code = code
  }
}

export function musicLibraryDirectory(env = process.env) {
  const home = env && env.DSH_HOME ? env.DSH_HOME : join(homedir(), '.dsh')
  return join(home, 'star-pet', 'music')
}

/** Return safe display metadata for an allowed audio filename, or null. */
export function inspectMusicFilename(raw) {
  if (typeof raw !== 'string') return null
  let clean = raw.split(/[\\/]/).pop() || ''
  clean = clean.replace(/[\u0000-\u001f\u007f]/g, '').trim()
  if (!clean) return null
  const extension = extname(clean).toLowerCase()
  const mime = MUSIC_TYPES.get(extension)
  if (!mime) return null
  const rawStem = clean.slice(0, clean.length - extname(clean).length).trim()
  if (!rawStem) return null
  const stem = Array.from(rawStem).slice(0, 160).join('').trimEnd() || 'music'
  return { name: `${stem}${extension}`, ext: extension, mime }
}

/** Parse a single HTTP byte range (or return the whole-file range). */
export function parseByteRangeHeader(header, size) {
  const total = Number(size)
  if (!Number.isFinite(total) || total <= 0) return null
  if (header === undefined || header === null || String(header).trim() === '') return { start: 0, end: total - 1 }
  const match = /^bytes=(\d*)-(\d*)$/.exec(String(header).trim())
  if (!match || (!match[1] && !match[2])) return null
  let start
  let end
  if (!match[1]) {
    const suffix = Number(match[2])
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return null
    start = Math.max(0, total - suffix)
    end = total - 1
  } else {
    start = Number(match[1])
    end = match[2] ? Number(match[2]) : total - 1
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || end < start || start >= total) return null
    end = Math.min(end, total - 1)
  }
  return { start, end }
}

/** Whether a filename is a chart document this library is allowed to import. */
export function isJqmgFilename(raw) {
  if (typeof raw !== 'string') return false
  const base = raw.split(/[\\/]/).pop() || ''
  if (base.length <= JQMG_EXTENSION.length) return false
  return extname(base).toLowerCase() === JQMG_EXTENSION
}

/** Stable per-library-track imprint shared by every difficulty of that song. */
export function songStampForTrack(trackId) {
  if (typeof trackId !== 'string' || !/^[a-z0-9-]{4,100}$/.test(trackId)) throw new MusicLibraryError('bad_track')
  return `sps-${createHash('sha256').update(`star-pet:4k:song:${trackId}`).digest('hex').slice(0, 24)}`
}

/**
 * Optional inline cover art for a song bundle. Missing/null/empty means "no
 * cover uploaded": every UI surface then shows the default note symbol (♪).
 * Uploaded art must already be a base64 raster data URL; SVG/HTML is rejected.
 */
export function normalizeJqmgJacket(value) {
  if (value === undefined || value === null || value === '') return ''
  if (typeof value !== 'string' || value.length > MAX_JQMG_JACKET_CHARS) throw new MusicLibraryError('bad_jacket')
  const match = /^data:image\/(webp|png|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value)
  if (!match || match[2].length % 4 !== 0) throw new MusicLibraryError('bad_jacket')
  return value
}

/** Optional original audio embedded inside a song bundle, kept apart from the library. */
export function normalizeJqmgAudio(value) {
  if (value === undefined || value === null || value === '') return null
  if (typeof value !== 'object' || Array.isArray(value)) throw new MusicLibraryError('bad_audio')
  const ext = typeof value.ext === 'string' ? value.ext.toLowerCase() : ''
  const mime = MUSIC_TYPES.get(ext)
  if (!mime || value.mime !== mime) throw new MusicLibraryError('bad_audio')
  const info = inspectMusicFilename(typeof value.name === 'string' ? value.name : `song${ext}`)
  if (!info || info.ext !== ext) throw new MusicLibraryError('bad_audio')
  const data = value.data
  if (typeof data !== 'string' || !data || data.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) throw new MusicLibraryError('bad_audio')
  const bytes = Buffer.from(data, 'base64')
  if (!bytes.length || bytes.length > MAX_MUSIC_BYTES || bytes.toString('base64') !== data) throw new MusicLibraryError('bad_audio')
  return { name: info.name, mime, ext, data }
}

/** One canonical .jqmg filename per song bundle (all its difficulties live inside). */
export function jqmgFilename(bundle) {
  const source = Array.isArray(bundle) ? (bundle[0] || {}) : (bundle || {})
  const title = String(source.title || source.trackId || 'chart')
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').replace(/[. ]+$/g, '').trim().slice(0, 120) || 'chart'
  return `${title}${JQMG_EXTENSION}`
}

/**
 * Serialize one song's complete chart set as a single .jqmg v2 document.
 * Accepts { trackId, title, artist, jacket?, charts: [...] } (or an array).
 * Each chart is one difficulty; no 3/4 difficulty hard-coding exists here.
 */
export function encodeJqmg(raw) {
  if (!raw || typeof raw !== 'object') throw new MusicLibraryError('bad_chart')
  const bundle = Array.isArray(raw) ? { trackId: raw[0]?.trackId, title: raw[0]?.title, artist: raw[0]?.artist, jacket: raw[0]?.jacket, charts: raw } : raw
  if (typeof bundle.trackId !== 'string' || !/^[a-z0-9-]{4,100}$/.test(bundle.trackId)) throw new MusicLibraryError('bad_track')
  const songStamp = songStampForTrack(bundle.trackId)
  if (bundle.songStamp !== undefined && bundle.songStamp !== songStamp) throw new MusicLibraryError('song_stamp_mismatch')
  if (typeof bundle.title !== 'string' || !bundle.title.trim()) throw new MusicLibraryError('missing_title')
  if (typeof bundle.artist !== 'string' || !bundle.artist.trim()) throw new MusicLibraryError('missing_artist')
  const jacket = normalizeJqmgJacket(bundle.jacket)
  const audio = normalizeJqmgAudio(bundle.audio)
  if (!Array.isArray(bundle.charts) || bundle.charts.length < 1) throw new MusicLibraryError('bad_chart')
  if (bundle.charts.length > JQMG_MAX_DIFFICULTIES) throw new MusicLibraryError('too_many_difficulties')
  const seen = new Set()
  const charts = bundle.charts.map((entry) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) throw new MusicLibraryError('bad_chart')
    if (entry.songStamp !== undefined && entry.songStamp !== songStamp) throw new MusicLibraryError('song_stamp_mismatch')
    const difficulty = typeof entry.difficulty === 'string' ? entry.difficulty.trim().toUpperCase() : ''
    if (!/^[A-Z0-9_-]{2,16}$/.test(difficulty)) throw new MusicLibraryError('bad_difficulty')
    if (seen.has(difficulty)) throw new MusicLibraryError('duplicate_difficulty')
    seen.add(difficulty)
    const normalized = normalizeChart({ ...entry, version: 1, game: 'star-pet-4k', difficulty, trackId: bundle.trackId, title: bundle.title, artist: bundle.artist }, bundle.trackId, bundle.title)
    if (!normalized) throw new MusicLibraryError('bad_chart')
    return {
      songStamp, difficulty: normalized.difficulty, level: normalized.level, ...(normalized.internalLevel !== undefined ? { internalLevel: normalized.internalLevel } : {}),
      columns: normalized.columns, offset: normalized.offset, ...(normalized.bpm !== undefined ? { bpm: normalized.bpm } : {}),
      ...(normalized.durationSec !== undefined ? { durationSec: normalized.durationSec } : {}),
      flowSpeed: normalized.flowSpeed, ...(normalized.flowSpeedNodes ? { flowSpeedNodes: normalized.flowSpeedNodes } : {}), notes: normalized.notes,
      ...(normalized.columns === 6 ? { trackTransitions: normalized.trackTransitions || [] } : {}),
      ...(normalized.previewNotesDuringCountdown ? { previewNotesDuringCountdown: true } : {}),
      ...(normalized.firstPerfectStartsAudio ? { firstPerfectStartsAudio: true } : {}),
    }
  })
  sortCharts(charts)
  return JSON.stringify({
    format: JQMG_FORMAT, formatVersion: JQMG_FORMAT_VERSION, version: 1, game: 'star-pet-4k',
    trackId: bundle.trackId, songStamp, title: bundle.title.trim(), artist: bundle.artist.trim(), ...(jacket ? { jacket } : {}), ...(audio ? { audio } : {}), charts,
  }, null, 2) + '\n'
}

/**
 * Decode one .jqmg v2 song bundle. Returns { trackId, title, artist, charts, jacket? }.
 * Older v1 single-difficulty files are rejected with code legacy_single_chart.
 */
export function decodeJqmg(text) {
  let raw
  try { raw = JSON.parse(String(text ?? '')) } catch (error) { throw new MusicLibraryError('bad_json') }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new MusicLibraryError('bad_format')
  if (raw.format !== JQMG_FORMAT) throw new MusicLibraryError('bad_format')
  if (raw.formatVersion === 1) throw new MusicLibraryError('legacy_single_chart')
  if (raw.formatVersion !== JQMG_FORMAT_VERSION || raw.version !== 1 || raw.game !== 'star-pet-4k') throw new MusicLibraryError('bad_format')
  if (typeof raw.trackId !== 'string' || !/^[a-z0-9-]{4,100}$/.test(raw.trackId)) throw new MusicLibraryError('bad_track')
  if (typeof raw.songStamp !== 'string' || raw.songStamp !== songStampForTrack(raw.trackId)) throw new MusicLibraryError('song_stamp_mismatch')
  if (typeof raw.title !== 'string' || !raw.title.trim()) throw new MusicLibraryError('missing_title')
  if (typeof raw.artist !== 'string' || !raw.artist.trim()) throw new MusicLibraryError('missing_artist')
  const jacket = normalizeJqmgJacket(raw.jacket)
  const audio = normalizeJqmgAudio(raw.audio)
  if (!Array.isArray(raw.charts) || raw.charts.length < 1) throw new MusicLibraryError('bad_chart')
  if (raw.charts.length > JQMG_MAX_DIFFICULTIES) throw new MusicLibraryError('too_many_difficulties')
  const seen = new Set()
  const charts = raw.charts.map((entry) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) throw new MusicLibraryError('bad_chart')
    if (entry.songStamp !== raw.songStamp) throw new MusicLibraryError('song_stamp_mismatch')
    const difficulty = typeof entry.difficulty === 'string' ? entry.difficulty.trim().toUpperCase() : ''
    if (!/^[A-Z0-9_-]{2,16}$/.test(difficulty)) throw new MusicLibraryError('bad_difficulty')
    if (seen.has(difficulty)) throw new MusicLibraryError('duplicate_difficulty')
    seen.add(difficulty)
    const chart = normalizeChart({ ...entry, version: 1, game: 'star-pet-4k', difficulty, trackId: raw.trackId, title: raw.title, artist: raw.artist }, raw.trackId, raw.title)
    if (!chart) throw new MusicLibraryError('bad_chart')
    chart.songStamp = raw.songStamp
    return chart
  })
  return { trackId: raw.trackId, songStamp: raw.songStamp, title: raw.title.trim(), artist: raw.artist.trim(), ...(jacket ? { jacket } : {}), ...(audio ? { audio } : {}), charts: sortCharts(charts) }
}

function publicTrack(track) {
  return { id: track.id, name: track.name, size: track.size, mime: track.mime, ext: track.ext, addedAt: track.addedAt }
}

/** Validate and normalize an agent-authored 4K chart file. */
export function normalizeChart(raw, trackId, fallbackTitle = '') {
  if (!raw || typeof raw !== 'object' || raw.version !== 1 || (raw.columns !== 4 && raw.columns !== 6) || !Array.isArray(raw.notes)) return null
  if (raw.trackId !== undefined && raw.trackId !== trackId) return null
  if (raw.notes.length < 1 || raw.notes.length > 20000) return null
  const notes = []
  const seen = new Set()
  for (const rawNote of raw.notes) {
    if (!rawNote || typeof rawNote !== 'object') return null
    const time = Number(rawNote.time)
    const lane = Number(rawNote.lane)
    if (!Number.isFinite(time) || time < 0 || time > 3600 || !Number.isInteger(lane) || lane < 0 || lane >= raw.columns) return null
    const rounded = Math.round(time * 1000) / 1000
    const key = `${Math.round(rounded * 1000)}:${lane}`
    if (seen.has(key)) return null
    seen.add(key)
    if (rawNote.type !== undefined && rawNote.type !== 'tap' && rawNote.type !== 'hold') return null
    if (rawNote.type === 'hold') {
      const duration = Number(rawNote.duration)
      if (!Number.isFinite(duration) || duration < HOLD_MIN_DURATION_SEC || duration > HOLD_MAX_DURATION_SEC) return null
      const roundedDuration = Math.round(duration * 1000) / 1000
      if (roundedDuration < HOLD_MIN_DURATION_SEC || rounded + roundedDuration > 3600) return null
      notes.push({ time: rounded, lane, type: 'hold', duration: roundedDuration })
    } else notes.push({ time: rounded, lane })
  }
  notes.sort((a, b) => a.time - b.time || a.lane - b.lane)
  // Holds occupy their lane until their tail. Overlapping notes in the same
  // lane would be physically ambiguous, so reject them while allowing normal
  // chords/holds in other lanes at the same timestamp.
  const laneBusyUntil = Array(raw.columns).fill(-Infinity)
  for (const note of notes) {
    if (note.time < laneBusyUntil[note.lane] - 1e-9) return null
    if (note.type === 'hold') laneBusyUntil[note.lane] = Math.max(laneBusyUntil[note.lane], note.time + note.duration)
  }
  const offset = Number(raw.offset)
  const level = Number(raw.level)
  const levelLabel = typeof raw.level === 'string' && /^\d{1,2}\+$/.test(raw.level.trim()) ? raw.level.trim() : null
  const internalLevel = Number(raw.internalLevel)
  const bpm = Number(raw.bpm)
  const durationSec = Number(raw.durationSec)
  // Every chart owns its flow coefficient n (game speed remains a user
  // setting). Canonical documents explicitly carry n=1; old documents and
  // encodeJqmg inputs that omit it are upgraded to that default.
  let flowSpeed = CHART_FLOW_SPEED_DEFAULT
  if (raw.flowSpeed !== undefined) {
    if (typeof raw.flowSpeed !== 'number' || !Number.isFinite(raw.flowSpeed) || raw.flowSpeed <= 0 || raw.flowSpeed >= CHART_FLOW_SPEED_MAX) return null
    flowSpeed = Math.round(raw.flowSpeed * 1e6) / 1e6
    if (flowSpeed <= 0 || flowSpeed >= CHART_FLOW_SPEED_MAX) return null
  }
  let flowSpeedNodes
  if (raw.flowSpeedNodes !== undefined) {
    if (!Array.isArray(raw.flowSpeedNodes) || raw.flowSpeedNodes.length > CHART_FLOW_SPEED_NODE_LIMIT) return null
    let previousTime = -Infinity
    const normalizedNodes = []
    for (const rawNode of raw.flowSpeedNodes) {
      if (!rawNode || typeof rawNode !== 'object' || Array.isArray(rawNode)) return null
      const time = Number(rawNode.time)
      const coefficient = rawNode.coefficient
      if (!Number.isFinite(time) || time < 0 || time > 3600) return null
      if (typeof coefficient !== 'number' || !Number.isFinite(coefficient) || coefficient <= 0 || coefficient >= CHART_FLOW_SPEED_MAX) return null
      const roundedTime = Math.round(time * 1000) / 1000
      const roundedCoefficient = Math.round(coefficient * 1e6) / 1e6
      if (roundedTime <= previousTime || roundedCoefficient <= 0 || roundedCoefficient >= CHART_FLOW_SPEED_MAX) return null
      normalizedNodes.push({ time: roundedTime, coefficient: roundedCoefficient })
      previousTime = roundedTime
    }
    if (normalizedNodes.length) flowSpeedNodes = normalizedNodes
  }
  const chart = {
    version: 1,
    game: 'star-pet-4k',
    trackId,
    title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim().slice(0, 160) : fallbackTitle,
    artist: typeof raw.artist === 'string' ? raw.artist.trim().slice(0, 160) : '',
    difficulty: typeof raw.difficulty === 'string' && raw.difficulty.trim() ? raw.difficulty.trim().slice(0, 40) : 'Hard',
    level: levelLabel || (Number.isFinite(level) ? Math.max(1, Math.min(99, Math.round(level))) : 1),
    columns: raw.columns,
    // Chart sync offset in seconds (not the player's judgement-delay slider).
    // Negative values move the whole authored timeline earlier; allow ±2s so
    // preview-to-audio alignment corrections fit.
    offset: Number.isFinite(offset) ? Math.max(-2, Math.min(2, offset)) : 0,
    flowSpeed,
    notes,
  }
  if (flowSpeedNodes) chart.flowSpeedNodes = flowSpeedNodes
  if (Number.isFinite(bpm) && bpm > 0) chart.bpm = bpm
  if (Number.isFinite(durationSec) && durationSec > 0) chart.durationSec = durationSec
  if (Number.isFinite(internalLevel) && internalLevel > 0) chart.internalLevel = Math.max(1, Math.min(99, Math.round(internalLevel * 100) / 100))
  // Optional gameplay pre-roll: notes fall during the existing silent
  // countdown, but judgement is still enabled only after playback starts.
  // Only charts explicitly opting in are affected; other charts are unchanged.
  if (raw.previewNotesDuringCountdown === true) chart.previewNotesDuringCountdown = true
  // Optional manual start: after the countdown/pre-roll, keep authored timing
  // running in real time with audio paused. The first Critical Perfect or
  // Perfect note hit starts playback at the matching song position. Omitted
  // or false preserves the previous automatic-start behavior.
  if (raw.firstPerfectStartsAudio === true) chart.firstPerfectStartsAudio = true
  if (raw.columns === 6) {
    // Temporary 4K↔6K track mode changes. Each transition is a linear fade in
    // seconds; targets alternate from the current width (starts at 4 lanes).
    // The schedule is chart data, never a global runtime default: every
    // six-column difficulty must explicitly carry its own non-empty list.
    const transitions = raw.trackTransitions
    if (!Array.isArray(transitions) || transitions.length < 1 || transitions.length > 32) return null
    let previousEnd = -1
    let current = 4
    const normalizedTransitions = []
    for (const transition of transitions) {
      if (!transition || typeof transition !== 'object') return null
      const at = Number(transition.time)
      const duration = Number(transition.duration)
      const to = Number(transition.to)
      if (!Number.isFinite(at) || at < 0 || !Number.isFinite(duration) || duration <= 0 || duration > 60 || (to !== 4 && to !== 6) || to === current) return null
      if (at <= previousEnd || at + duration > 3600) return null
      normalizedTransitions.push({ time: Math.round(at * 1000) / 1000, to, duration: Math.round(duration * 1000) / 1000 })
      previousEnd = at + duration
      current = to
    }
    chart.trackTransitions = normalizedTransitions
  } else if (raw.trackTransitions !== undefined) {
    // Four-lane charts do not carry dormant six-lane schedules; a future 6K
    // difficulty must explicitly set columns:6 together with its own table.
    if (!Array.isArray(raw.trackTransitions) || raw.trackTransitions.length !== 0) return null
  }
  return chart
}

function chartSummary(chart) {
  if (!chart) return null
  return {
    columns: chart.columns, difficulty: chart.difficulty, level: chart.level,
    noteCount: chart.notes.length, bpm: chart.bpm || null,
  }
}

function sortCharts(charts) {
  return charts.sort((a, b) => {
    const ai = CHART_DIFFICULTY_ORDER.indexOf(String(a.difficulty || '').toUpperCase())
    const bi = CHART_DIFFICULTY_ORDER.indexOf(String(b.difficulty || '').toUpperCase())
    return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi) || (parseFloat(a.level) || 0) - (parseFloat(b.level) || 0) || String(a.difficulty).localeCompare(String(b.difficulty))
  })
}

function validTrack(track) {
  return Boolean(track && typeof track === 'object'
    && typeof track.id === 'string' && /^[a-z0-9-]{4,100}$/.test(track.id)
    && typeof track.name === 'string' && typeof track.mime === 'string'
    && MUSIC_TYPES.has(track.ext) && typeof track.size === 'number'
    && Number.isFinite(track.addedAt))
}

export function createMusicLibrary(options = {}) {
  const dir = typeof options.dir === 'string' && options.dir ? options.dir : musicLibraryDirectory()
  const maxTrackBytes = options.maxTrackBytes ?? MAX_MUSIC_BYTES
  const maxTracks = options.maxTracks ?? MAX_MUSIC_TRACKS
  const now = options.now || (() => Date.now())
  const metadataPath = join(dir, 'library.json')
  const chartsDir = join(dir, 'charts')
  const artworksDir = join(dir, 'artworks')
  const chartAudioDir = join(dir, 'chart-audio')
  let tracks = []
  let chartEntriesCache = null
  const materializedAudio = new Map()
  let loaded = false
  let loading = null
  let queue = Promise.resolve()
  let sequence = 0

  function enqueue(work) {
    const result = queue.then(work, work)
    queue = result.then(() => undefined, () => undefined)
    return result
  }

  async function init() {
    if (loaded) return
    if (!loading) {
      loading = (async () => {
        await mkdir(dir, { recursive: true })
        try {
          const raw = JSON.parse(await readFile(metadataPath, 'utf8'))
          if (raw && raw.version === 1 && Array.isArray(raw.tracks)) tracks = raw.tracks.filter(validTrack).map((track) => ({ ...track }))
        } catch (error) {
          if (error && error.code !== 'ENOENT') tracks = []
        }
        loaded = true
      })().finally(() => { loading = null })
    }
    return loading
  }

  async function saveMetadata(next) {
    const temp = join(dir, `.library-${process.pid}-${Date.now()}-${randomBytes(3).toString('hex')}.tmp`)
    try {
      await writeFile(temp, JSON.stringify({ version: 1, tracks: next }, null, 2), { encoding: 'utf8', flag: 'wx' })
      await rename(temp, metadataPath)
    } catch (error) {
      await unlink(temp).catch(() => {})
      throw error
    }
  }

  function nextId() {
    sequence += 1
    return `t${now().toString(36)}-${process.pid.toString(36)}-${sequence.toString(36)}-${randomBytes(4).toString('hex')}`
  }

  async function loadChartEntries() {
    let files = []
    try { files = await readdir(chartsDir, { withFileTypes: true }) } catch (error) { return [] }
    const chartFiles = files.filter((entry) => entry.isFile() && isJqmgFilename(entry.name)).sort((left, right) => left.name.localeCompare(right.name))
    const signatureParts = []
    for (const entry of chartFiles) {
      try { const info = await stat(join(chartsDir, entry.name)); signatureParts.push(`${entry.name}:${info.size}:${info.mtimeMs}`) }
      catch (error) { signatureParts.push(`${entry.name}:missing`) }
    }
    const signature = signatureParts.join('|')
    if (chartEntriesCache && chartEntriesCache.signature === signature) return chartEntriesCache.entries
    const entries = []
    for (const entry of chartFiles) {
      try {
        const text = await readFile(join(chartsDir, entry.name), 'utf8')
        entries.push({ name: entry.name, ...decodeJqmg(text) })
      } catch (error) { /* ignore unreadable/legacy files; other bundles stay usable */ }
    }
    chartEntriesCache = { signature, entries }
    return entries
  }

  /** Decode embedded audio into the bundle-only isolated audio area (never library files/metadata). */
  async function ensureEmbeddedAudio(bundle) {
    const audio = bundle && bundle.audio
    if (!audio) return ''
    const digest = createHash('sha256').update(audio.data, 'base64').digest('hex').slice(0, 16)
    const path = join(chartAudioDir, `${bundle.trackId}-${digest}${audio.ext}`)
    if (!materializedAudio.has(path)) {
      materializedAudio.set(path, (async () => {
        await mkdir(chartAudioDir, { recursive: true })
        try {
          const info = await stat(path)
          if (info.isFile() && info.size > 0) return path
        } catch (error) { if (error.code !== 'ENOENT') throw error }
        const temp = join(chartAudioDir, `.${bundle.trackId}-${process.pid}-${Date.now()}-${randomBytes(3).toString('hex')}.tmp`)
        try {
          await writeFile(temp, Buffer.from(audio.data, 'base64'), { flag: 'wx' })
          await rename(temp, path)
        } catch (error) {
          await unlink(temp).catch(() => {})
          if (error.code !== 'EEXIST') throw error
        }
        return path
      })().catch((error) => { materializedAudio.delete(path); throw error }))
    }
    return materializedAudio.get(path)
  }

  function bundleFor(entries, trackId) {
    let found = null
    for (const entry of entries) if (entry.trackId === trackId) found = entry
    return found
  }

  function storedArtworkMeta(track) {
    const artwork = track && track.artwork
    if (!artwork || typeof artwork !== 'object' || !STORED_ARTWORK_TYPES.has(artwork.ext) || STORED_ARTWORK_TYPES.get(artwork.ext) !== artwork.mime) return null
    return { ext: artwork.ext, mime: artwork.mime }
  }

  function storedArtworkPath(track) {
    const meta = storedArtworkMeta(track)
    return meta ? join(artworksDir, `${track.id}.${meta.ext}`) : ''
  }

  async function hasStoredArtwork(track) {
    const path = storedArtworkPath(track)
    if (!path) return false
    try { return (await stat(path)).isFile() } catch (error) { return false }
  }

  async function storedArtworkDataUrl(track) {
    const meta = storedArtworkMeta(track)
    const path = storedArtworkPath(track)
    if (!meta || !path) return ''
    try {
      const bytes = await readFile(path)
      if (!bytes.length || bytes.length > MAX_STORED_ARTWORK_BYTES) return ''
      return `data:${meta.mime};base64,${bytes.toString('base64')}`
    } catch (error) { return '' }
  }

  async function list() {
    await init()
    const entries = await loadChartEntries()
    const listed = []
    for (const track of tracks) {
      const bundle = bundleFor(entries, track.id)
      const charts = bundle ? bundle.charts : []
      const summaries = charts.map(chartSummary)
      listed.push({
        ...publicTrack(track),
        // Player-facing metadata comes from the song's own .jqmg bundle when
        // present. Artwork-only songs saved before any chart exists keep their
        // title/artist/jacket as a persistent library sidecar.
        title: track.title || (bundle && bundle.title ? bundle.title : track.name.replace(/\.[^.]+$/, '')),
        artist: track.artist || (bundle && bundle.artist ? bundle.artist : ''),
        hasJacket: Boolean((await hasStoredArtwork(track)) || (bundle && bundle.jacket)),
        chart: summaries[0] || null,
        charts: summaries,
      })
    }
    // Self-contained imported bundles bring their own audio. They are listed
    // as independent entries without being added to library.json or touching
    // any user music file. Bundles without audio still require a library track.
    for (const bundle of entries) {
      if (!bundle.audio || tracks.some((track) => track.id === bundle.trackId)) continue
      const audio = bundle.audio
      const size = Math.floor(audio.data.length * 3 / 4) - (audio.data.endsWith('==') ? 2 : audio.data.endsWith('=') ? 1 : 0)
      const charts = bundle.charts
      const summaries = charts.map(chartSummary)
      listed.push({
        id: bundle.trackId, name: audio.name, size, mime: audio.mime, ext: audio.ext, addedAt: 0,
        title: bundle.title, artist: bundle.artist, hasJacket: Boolean(bundle.jacket),
        chart: summaries[0] || null, charts: summaries, imported: true, embeddedAudio: true,
      })
    }
    return {
      tracks: listed,
      directory: dir,
      chartsDirectory: chartsDir,
      limits: { maxTrackBytes, maxTracks },
    }
  }

  async function loadChartsFor(track) {
    const bundle = bundleFor(await loadChartEntries(), track.id)
    if (!bundle) return []
    // Manual library edits are display overrides only. The .jqmg file remains
    // byte-for-byte authored data; charts handed to picker/game carry the
    // edited title/artist so both surfaces show the same song identity.
    return bundle.charts.map((chart) => ({
      ...chart,
      ...(track.title ? { title: track.title } : {}),
      ...(track.artist ? { artist: track.artist } : {}),
    }))
  }

  async function readCharts(id) {
    if (typeof id !== 'string' || !/^[a-z0-9-]{4,100}$/.test(id)) return []
    await init()
    const track = tracks.find((item) => item.id === id)
    if (!track) {
      const bundle = bundleFor(await loadChartEntries(), id)
      return bundle && bundle.audio ? bundle.charts : []
    }
    return loadChartsFor(track)
  }

  async function readChart(id, difficulty) {
    const charts = await readCharts(id)
    if (!charts.length) return null
    if (difficulty === undefined || difficulty === null || difficulty === '') return charts[0]
    if (typeof difficulty !== 'string' || !/^[A-Za-z0-9_-]{2,16}$/.test(difficulty)) return null
    const wanted = difficulty.toUpperCase()
    return charts.find((chart) => String(chart.difficulty).toUpperCase() === wanted) || null
  }

  /**
   * Save manually edited display metadata and optionally replace the cover.
   * An omitted/empty jacket keeps the current artwork, so a charted song can
   * rename title/artist without re-uploading. Works before or after a .jqmg
   * exists; manual values override bundle display metadata in memory and the
   * bundle file itself is never rewritten by this operation.
   */
  async function setTrackArtwork(id, display = {}) {
    if (typeof id !== 'string' || !/^[a-z0-9-]{4,100}$/.test(id)) throw new MusicLibraryError('bad_track')
    const title = typeof display.title === 'string' ? display.title.trim().slice(0, 160) : ''
    const artist = typeof display.artist === 'string' ? display.artist.trim().slice(0, 160) : ''
    if (!title) throw new MusicLibraryError('missing_title')
    if (!artist) throw new MusicLibraryError('missing_artist')
    const replacesArtwork = display.jacket !== undefined && display.jacket !== null && display.jacket !== ''
    let artwork = null
    let bytes = null
    if (replacesArtwork) {
      const jacket = normalizeJqmgJacket(display.jacket)
      if (!jacket) throw new MusicLibraryError('bad_jacket')
      const match = /^data:image\/(webp|png|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/.exec(jacket)
      const mime = match ? `image/${match[1]}` : ''
      const ext = match ? (match[1] === 'jpeg' ? 'jpg' : match[1]) : ''
      if (!match || STORED_ARTWORK_TYPES.get(ext) !== mime) throw new MusicLibraryError('bad_jacket')
      bytes = Buffer.from(match[2], 'base64')
      if (!bytes.length || bytes.length > MAX_STORED_ARTWORK_BYTES) throw new MusicLibraryError('bad_jacket')
      artwork = { mime, ext }
    }
    return enqueue(async () => {
      await init()
      const track = tracks.find((item) => item.id === id)
      if (!track) throw new MusicLibraryError('unknown_track')
      const previousPath = storedArtworkPath(track)
      const nextTrack = { ...track, title, artist, ...(artwork ? { artwork } : {}) }
      const next = tracks.map((item) => item.id === id ? nextTrack : item)
      const target = artwork ? join(artworksDir, `${id}.${artwork.ext}`) : ''
      if (artwork) {
        const temp = join(artworksDir, `.${id}-${process.pid}-${Date.now()}-${randomBytes(3).toString('hex')}.tmp`)
        await mkdir(artworksDir, { recursive: true })
        try {
          await writeFile(temp, bytes, { flag: 'wx' })
          await rename(temp, target)
        } catch (error) {
          await unlink(temp).catch(() => {})
          throw new MusicLibraryError('write_failed')
        }
      }
      try {
        await saveMetadata(next)
      } catch (error) {
        throw new MusicLibraryError('write_failed')
      }
      tracks = next
      if (target && previousPath && previousPath !== target) await unlink(previousPath).catch(() => {})
      return publicTrack(nextTrack)
    })
  }

  /** Inline cover-art data URL (manual sidecar first, then bundle), or ''. */
  async function readJacket(id) {
    if (typeof id !== 'string' || !/^[a-z0-9-]{4,100}$/.test(id)) return ''
    await init()
    const track = tracks.find((item) => item.id === id)
    if (!track) {
      const bundle = bundleFor(await loadChartEntries(), id)
      return bundle && bundle.audio && bundle.jacket ? bundle.jacket : ''
    }
    const stored = await storedArtworkDataUrl(track)
    if (stored) return stored
    const bundle = bundleFor(await loadChartEntries(), id)
    return bundle && typeof bundle.jacket === 'string' && bundle.jacket ? bundle.jacket : ''
  }

  /** Import one .jqmg song bundle (all its difficulties) and replace that song's set atomically. */
  async function importChart({ name, text } = {}) {
    if (!isJqmgFilename(name)) throw new MusicLibraryError('unsupported_chart_type')
    if (typeof text !== 'string' || !text.trim()) throw new MusicLibraryError('bad_chart')
    if (Buffer.byteLength(text, 'utf8') > MAX_JQMG_BYTES) throw new MusicLibraryError('too_large')
    const bundle = decodeJqmg(text)
    return enqueue(async () => {
      await init()
      const track = tracks.find((item) => item.id === bundle.trackId)
      if (!track && !bundle.audio) throw new MusicLibraryError('unknown_track')
      await mkdir(chartsDir, { recursive: true })
      const entries = await loadChartEntries()
      const previous = entries.filter((entry) => entry.trackId === bundle.trackId)
      let finalName = jqmgFilename(bundle)
      let suffix = 0
      while (entries.some((entry) => entry.name === finalName && entry.trackId !== bundle.trackId)) {
        suffix += 1
        finalName = jqmgFilename(bundle).replace(/\.jqmg$/i, ` [${bundle.trackId.slice(-8)}-${suffix}].jqmg`)
      }
      const temp = join(chartsDir, `.import-chart-${process.pid}-${Date.now()}-${randomBytes(4).toString('hex')}.tmp`)
      try {
        // Import the bundled original first into its own chart-audio area.
        // A chart without embedded audio keeps the legacy library-track flow.
        if (bundle.audio) await ensureEmbeddedAudio(bundle)
        await writeFile(temp, encodeJqmg(bundle), { encoding: 'utf8', flag: 'wx' })
        for (const old of previous) await unlink(join(chartsDir, old.name)).catch(() => {})
        await rename(temp, join(chartsDir, finalName))
      } catch (error) {
        await unlink(temp).catch(() => {})
        if (error instanceof MusicLibraryError) throw error
        throw new MusicLibraryError('write_failed')
      }
      chartEntriesCache = null
      return { ...bundle, filename: finalName }
    })
  }

  async function importStream({ name, stream }) {
    const info = inspectMusicFilename(name)
    if (!info) throw new MusicLibraryError('unsupported_type')
    if (!stream || typeof stream.on !== 'function') throw new MusicLibraryError('bad_stream')
    return enqueue(async () => {
      await init()
      if (tracks.length >= maxTracks) throw new MusicLibraryError('library_full')
      let id = nextId()
      while (tracks.some((track) => track.id === id)) id = nextId()
      const temp = join(dir, `.import-${id}.tmp`)
      const final = join(dir, `${id}${info.ext}`)
      let bytes = 0
      const limiter = new Transform({
        transform(chunk, encoding, callback) {
          bytes += chunk.length
          if (bytes > maxTrackBytes) callback(new MusicLibraryError('too_large'))
          else callback(null, chunk)
        },
      })
      try {
        await pipeline(stream, limiter, createWriteStream(temp, { flags: 'wx', mode: 0o600 }))
        if (bytes === 0) throw new MusicLibraryError('empty_file')
        const track = { id, name: info.name, size: bytes, mime: info.mime, ext: info.ext, addedAt: now() }
        const next = [...tracks, track]
        await rename(temp, final)
        try {
          await saveMetadata(next)
        } catch (error) {
          await unlink(final).catch(() => {})
          throw new MusicLibraryError('write_failed')
        }
        tracks = next
        return publicTrack(track)
      } catch (error) {
        await unlink(temp).catch(() => {})
        if (error instanceof MusicLibraryError) throw error
        throw new MusicLibraryError('read_failed')
      }
    })
  }

  async function remove(id) {
    if (typeof id !== 'string' || !/^[a-z0-9-]{4,100}$/.test(id)) return false
    return enqueue(async () => {
      await init()
      const match = tracks.find((track) => track.id === id)
      const attachedEntries = (await loadChartEntries()).filter((entry) => entry.trackId === id)
      // Self-contained imports can exist only as a .jqmg with embedded audio:
      // they are deliberately absent from library.json/tracks. Removing one
      // must delete that bundle (and its extracted audio), not reject it as
      // "not found" and leave an undeletable row in the music library.
      const embeddedOnly = attachedEntries.some((entry) => entry.audio)
      if (!match && !embeddedOnly) return false
      if (match) {
        const next = tracks.filter((track) => track.id !== id)
        try {
          await saveMetadata(next)
        } catch (error) {
          throw new MusicLibraryError('write_failed')
        }
        tracks = next
        await unlink(join(dir, `${match.id}${match.ext}`)).catch(() => {})
        const artworkPath = storedArtworkPath(match)
        if (artworkPath) await unlink(artworkPath).catch(() => {})
      }
      for (const entry of attachedEntries) {
        await unlink(join(chartsDir, entry.name)).catch(() => {})
      }
      // Extracted originals live in a chart-only area. Match only this id's
      // digest-named materialization or its crash-leftover temp name, never a
      // different trackId that merely begins with the same characters.
      let audioNames = []
      try { audioNames = await readdir(chartAudioDir) } catch (error) { /* no embedded audio extracted yet */ }
      for (const audioName of audioNames) {
        const prefix = `${id}-`
        const ownedAudio = audioName.startsWith(prefix) && /^[a-f0-9]{16}\.[a-z0-9]+$/.test(audioName.slice(prefix.length))
        const tempPrefix = `.${id}-`
        const ownedTemp = audioName.startsWith(tempPrefix) && /^\d+-\d+-[a-f0-9]{6}\.tmp$/.test(audioName.slice(tempPrefix.length))
        if (ownedAudio || ownedTemp) {
          await rm(join(chartAudioDir, audioName), { recursive: true, force: true }).catch(() => {})
        }
      }
      await unlink(join(chartsDir, `${id}.json`)).catch(() => {})
      await rm(join(chartsDir, id), { recursive: true, force: true }).catch(() => {})
      chartEntriesCache = null
      return true
    })
  }

  async function locate(id) {
    if (typeof id !== 'string' || !/^[a-z0-9-]{4,100}$/.test(id)) return null
    await init()
    const track = tracks.find((item) => item.id === id)
    const bundle = bundleFor(await loadChartEntries(), id)
    if (bundle && bundle.audio) {
      let path
      try { path = await ensureEmbeddedAudio(bundle) } catch (error) { return null }
      const source = track || {
        id, name: bundle.audio.name, size: Math.floor(bundle.audio.data.length * 3 / 4),
        mime: bundle.audio.mime, ext: bundle.audio.ext, addedAt: 0,
      }
      return { track: publicTrack(source), path, embedded: true }
    }
    if (!track) return null
    try {
      const info = await stat(join(dir, `${track.id}${track.ext}`))
      if (!info.isFile()) return null
    } catch (error) {
      return null
    }
    return { track: publicTrack(track), path: join(dir, `${track.id}${track.ext}`) }
  }

  return { directory: dir, chartsDirectory: chartsDir, list, importStream, importChart, remove, locate, readChart, readCharts, setTrackArtwork, readJacket }
}
