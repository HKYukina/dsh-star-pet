(() => {
  'use strict'
  const DATA = window.__RHYTHM_WINDOW_DATA__
  if (!DATA) return
  const SIX_LANE_CORE = globalThis.StarPetSixLane
  if (!SIX_LANE_CORE) throw new Error('StarPet six-lane core module was not loaded')
  const PICKER_SORT_CORE = globalThis.StarPetPickerSort
  if (!PICKER_SORT_CORE) throw new Error('StarPet picker sort core module was not loaded')
  const FLOW_SPEED_CORE = globalThis.StarPetFlowSpeed
  if (!FLOW_SPEED_CORE) throw new Error('StarPet flow-speed core module was not loaded')

  const CRITICAL_MS = 40
  const PERFECT_MS = 80
  const FAR_MS = 160
  const HOLD_DENSITY_MS = 100
  const START_DELAY_MS = 3000
  const INTRO_DURATION_MS = 3800
  const INTRO_FADE_MS = 360
  const SETTLEMENT_DELAY_MS = 3000
  const RESULT_ACTION_ARM_MS = 800
  const TRACK_SIZE_MIN = 1
  const TRACK_SIZE_DEFAULT = 6.3
  const TRACK_SIZE_BASE = 4
  const TRACK_SIZE_MAX = 10
  const BACKGROUND_OPACITY_MIN = 0
  const BACKGROUND_OPACITY_DEFAULT = 100
  const BACKGROUND_OPACITY_MAX = 100
  // Size 4.0 is the pre-setting reference size. Larger values grow the whole
  // field (track art + taps) up to 1.5x at 10.0, anchored at the judge line.
  const TRACK_SIZE_SCALE_PER_UNIT = 0.5 / (TRACK_SIZE_MAX - TRACK_SIZE_BASE)
  // Built-in optional 4K↔6K gameplay comes from rhythm-six-lane.cjs.
  const KEY_CODES = SIX_LANE_CORE.KEY_CODES
  const KEY_LABELS = SIX_LANE_CORE.KEY_LABELS
  const DIFFICULTY_ORDER = ['LUM', 'STE', 'ABY', 'BYD']
  const LANE_X = SIX_LANE_CORE.FOUR_LANE_X
  const START_Y = 0.14
  const JUDGE_Y = 1470 / 2047
  const EPS = 1e-7
  const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || 0))
  const byId = (id) => document.getElementById(id)

  const tracks = Array.isArray(DATA.tracks) ? DATA.tracks : []
  for (const track of tracks) {
    if (!Array.isArray(track.charts)) track.charts = track.chart ? [{ chart: track.chart, best: track.best || null }] : []
    track.charts = track.charts
      .filter((entry) => entry && entry.chart)
      .map((entry) => ({ ...entry, chart: { ...entry.chart, difficulty: String(entry.chart.difficulty || 'ABY').toUpperCase() } }))
      .sort(sortChartEntries)
  }
  let speed = clamp(DATA.speed || 5, 1, 6.5)
  let offsetMs = clamp(DATA.offsetMs || 0, -200, 200)
  let trackSize = clamp(DATA.trackSize === undefined ? TRACK_SIZE_DEFAULT : DATA.trackSize, TRACK_SIZE_MIN, TRACK_SIZE_MAX)
  let backgroundOpacity = clamp(DATA.backgroundOpacity === undefined ? BACKGROUND_OPACITY_DEFAULT : DATA.backgroundOpacity, BACKGROUND_OPACITY_MIN, BACKGROUND_OPACITY_MAX)
  let judgementDelay = offsetMs / 1000
  let fallSeconds = 2 / speed
  // speed above is the user's GAME speed (persisted setting). chartFlow is
  // the per-chart coefficient profile n(t); actual flow speed is speed×n(t).
  let chartFlow = FLOW_SPEED_CORE.createFlowProfile()
  let startDelayTimer = 0
  let introFadeTimer = 0
  let settlementDelayTimer = 0
  let countdownPreviewStartedAt = 0
  let countdownPreviewDurationMs = 0
  let countdownPreviewStartNow = 0
  let firstPerfectAudioPending = false
  let firstPerfectClockStart = 0
  let firstPerfectClockSongTime = 0
  let chart = {}
  let timeOffset = 0
  let durationSec = 0
  let notes = []
  let lastNoteTime = 0
  let baseTitle = '一起去打歌'
  let audio = null
  let audioWarmupCleanup = null
  let activeTrack = null
  let activeChartEntry = null
  let selectedTrackId = null
  let selectedDifficulty = null
  const PICKER_SORT_STORAGE_KEY = 'dsh-star-pet:rhythm-window-sort:v1'
  let pickerSortMode = 'level'
  let pickerSortDirection = 'asc'
  let bestKey = ''
  document.title = '一起去打歌'

  const playEl = byId('play')
  const playBackground = byId('playBackground')
  const field = byId('field')
  const hud = byId('hud')
  const trackImg = byId('track')
  const track6kImg = byId('track6k')
  const notesEl = byId('notes')
  const fxEl = byId('fx')
  const judgeEl = byId('judgement')
  const scoreEl = byId('score')
  const scoreboardEl = byId('scoreboard')
  const scoreTitleEl = byId('scoreTitle')
  const scoreDifficultyEl = byId('scoreDifficulty')
  const scoreJacketArt = byId('scoreJacketArt')
  const scoreJacketNote = byId('scoreJacketNote')
  const comboEl = byId('combo')
  const fpsEl = byId('fps')
  const petImg = byId('pet')
  const pauseEl = byId('pause')
  const gateEl = byId('gate')
  const resultEl = byId('result')
  const ratingEl = byId('rating')
  const resultScoreEl = byId('resultScore')
  const resultBadgesEl = byId('resultBadges')
  const badgeFC = byId('badgeFC')
  const badgeAP = byId('badgeAP')
  const resultPetEl = byId('resultPet')
  const resultFrameEl = byId('resultFrame')
  const keysEl = byId('keys')
  const pickerEl = byId('picker')
  const pickerCard = byId('pickerCard')
  const pickerBadgeArt = byId('pickerBadgeArt')
  pickerBadgeArt.src = DATA.assets.icon
  const pickerSongs = byId('pickerSongs')
  const pickerName = byId('pickerName')
  const pickerLevel = byId('pickerLevel')
  const pickerBest = byId('pickerBest')
  const pickerMaxScore = byId('pickerMaxScore')
  const pickerMaxRating = byId('pickerMaxRating')
  const pickerMaxScoreValue = byId('pickerMaxScoreValue')
  const pickerJacketImg = byId('pickerJacketImg')
  const pickerJacketNote = byId('pickerJacketNote')
  const pickerDifficulties = byId('pickerDifficulties')
  const pickerGear = byId('pickerGear')
  const pickerSettings = byId('pickerSettings')
  const pickerSpeed = byId('pickerSpeed')
  const pickerSpeedValue = byId('pickerSpeedValue')
  const pickerFall = byId('pickerFall')
  const pickerOffset = byId('pickerOffset')
  const pickerOffsetValue = byId('pickerOffsetValue')
  const pickerOffsetReset = byId('pickerOffsetReset')
  const pickerTrackSize = byId('pickerTrackSize')
  const pickerTrackSizeValue = byId('pickerTrackSizeValue')
  const pickerBackgroundOpacity = byId('pickerBackgroundOpacity')
  const pickerBackgroundOpacityValue = byId('pickerBackgroundOpacityValue')
  const pickerImport = byId('pickerImport')
  const pickerFiles = byId('pickerFiles')
  const pickerImportInput = byId('pickerImportInput')
  const pickerToast = byId('pickerToast')
  const pickerStart = byId('pickerStart')
  const pickerRandom = byId('pickerRandom')
  const pickerSort = byId('pickerSort')
  const pickerSortDirectionButton = byId('pickerSortDirection')
  const introEl = byId('trackIntro')
  const introJacketArt = byId('introJacketArt')
  const introJacketNote = byId('introJacketNote')
  const introTitleEl = byId('introTitle')
  const introArtistEl = byId('introArtist')
  const introDifficultyEl = byId('introDifficulty')
  const retryImg = byId('retryImg')
  const resumeImg = byId('resumeImg')
  const exitImg = byId('exitImg')
  trackImg.src = DATA.assets.track
  if (DATA.assets.track6k) track6kImg.src = DATA.assets.track6k
  petImg.src = DATA.assets.pet
  resumeImg.src = DATA.assets.continue
  retryImg.src = DATA.assets.retry
  exitImg.src = DATA.assets.exit
  if (DATA.assets.petCheer) resultPetEl.src = DATA.assets.petCheer
  if (DATA.assets.resultFrame) resultFrameEl.style.backgroundImage = `url("${DATA.assets.resultFrame}")`
  if (DATA.assets.scoreboard) scoreboardEl.style.backgroundImage = `url("${DATA.assets.scoreboard}")`
  petImg.draggable = false
  resultPetEl.draggable = false
  trackImg.draggable = false
  track6kImg.draggable = false
  for (const img of [resumeImg, retryImg, exitImg]) img.draggable = false
  // Decode the two note sprites while the picker/intro is still on screen.
  // Otherwise the first few preview frames pay the image-decode cost just as
  // the opening notes become visible, which can drop a frame on cold start.
  for (const src of [DATA.assets.tap, DATA.assets.hold]) {
    if (!src) continue
    try {
      const warm = new Image()
      warm.decoding = 'async'
      warm.src = src
      if (typeof warm.decode === 'function') warm.decode().catch(() => { /* best effort */ })
    } catch (error) { /* artwork is also loaded by the actual note nodes */ }
  }

  const keyEls = KEY_LABELS.map((label, lane) => {
    const el = document.createElement('span')
    el.className = 'key'
    el.textContent = label
    el.style.left = `${laneX(lane, 0) * 100}%`
    keysEl.appendChild(el)
    return el
  })

  let fieldHeight = 400
  let startY = START_Y
  let status = 'idle'
  let raf = 0
  let engine = null
  let renderCursor = 0
  let judgeAnimation = null
  let fpsFrames = 0
  let fpsStart = 0
  let fpsMin = Infinity
  let fpsValue = 0
  let lastScoreText = '0'
  let lastComboText = '0'
  let trackTransitions = []
  let trackMix = 0
  let resultScoreRaf = 0
  let resultSequence = 0
  let pickerToastTimer = 0
  let chartImportBusy = false
  let resultActionsReadyAt = 0
  const noteEls = new Map()

  function mixAt(time) {
    return SIX_LANE_CORE.mixAt(trackTransitions, time)
  }

  function laneX(lane, mix = trackMix) {
    return SIX_LANE_CORE.laneX(lane, mix)
  }

  function applyTrackMode(mix) {
    const look = SIX_LANE_CORE.appearance(mix)
    trackMix = look.mix
    field.style.transform = `translate3d(-50%, 0, 0) scale(${look.fieldScale.toFixed(4)})`
    field.dataset.lanes = look.lanes
    field.dataset.trackMix = trackMix.toFixed(3)
    trackImg.style.opacity = String(look.art4Opacity)
    track6kImg.style.opacity = String(look.art6Opacity)
    for (let lane = 0; lane < keyEls.length; lane += 1) {
      const key = keyEls[lane]
      key.style.left = `${(SIX_LANE_CORE.laneX(lane, trackMix) * 100).toFixed(3)}%`
      key.style.width = `${look.keyWidth.toFixed(2)}%`
      key.style.opacity = SIX_LANE_CORE.keyOpacity(lane, trackMix)
      key.style.pointerEvents = SIX_LANE_CORE.outerLaneAllowed(lane, trackMix) ? 'auto' : 'none'
      key.style.fontSize = `${look.keyFontPx.toFixed(2)}px`
    }
  }

  function layout() {
    const vw = window.innerWidth
    const vh = window.innerHeight
    const fitHeight = Math.min(820, Math.max(300, vh - 72))
    const scale = 1 + (clamp(trackSize, TRACK_SIZE_MIN, TRACK_SIZE_MAX) - TRACK_SIZE_BASE) * TRACK_SIZE_SCALE_PER_UNIT
    let height = fitHeight * scale
    let width = height * 1152 / 2047
    if (width > vw - 24) {
      width = Math.max(220, vw - 24)
      height = width * 2047 / 1152
    }
    // Keep the judge line at its familiar vertical location even when a large
    // track extends above the viewport. Notes then spawn at the visible top so
    // their full fall time stays visible; only decorative track art is clipped.
    const judgeScreenY = vh / 2 + (JUDGE_Y - 0.5) * fitHeight
    const top = judgeScreenY - JUDGE_Y * height
    field.style.width = `${width}px`
    field.style.height = `${height}px`
    field.style.top = `${top.toFixed(2)}px`
    applyTrackMode(trackMix)
    field.dataset.trackSize = clamp(trackSize, TRACK_SIZE_MIN, TRACK_SIZE_MAX).toFixed(1)
    comboEl.style.setProperty('--combo-digit-height', `${Math.max(32, Math.min(96, height * 0.078)).toFixed(1)}px`)
    startY = Math.max(START_Y, (8 - top) / height)
    hud.style.top = `${Math.max(8, Math.round(top) - 54)}px`
    fieldHeight = field.clientHeight || height
  }
  window.addEventListener('resize', layout)
  layout()

  function judgement(deltaMs) {
    const abs = Math.abs(deltaMs)
    if (abs <= CRITICAL_MS) return 'critical'
    if (abs <= PERFECT_MS) return 'perfect'
    if (abs <= FAR_MS) return 'far'
    return 'lost'
  }

  function formatScore(score) {
    const value = Math.max(0, Math.round(Number(score) || 0))
    return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  }

  function rating(score) {
    if (score >= 9900000) return 'EX+'
    if (score >= 9800000) return 'EX'
    if (score >= 9500000) return 'AA'
    if (score >= 9200000) return 'A'
    if (score >= 8900000) return 'B'
    if (score >= 8400000) return 'C'
    return 'D'
  }

  function encouragementFor(ratingValue) {
    if (ratingValue === 'EX+') return '极其强大的键盘力！'
    if (ratingValue === 'EX') return '极其厉害的准度！'
    if (ratingValue === 'AA') return '加油，下一次极其可以！'
    if (ratingValue === 'A') return '别灰心，极其相信自己哦！'
    return '极其越级了喵！'
  }

  function cancelResultSequence() {
    resultSequence += 1
    if (resultScoreRaf) cancelAnimationFrame(resultScoreRaf)
    resultScoreRaf = 0
  }

  function createEngine() {
    const counts = { critical: 0, perfect: 0, far: 0, lost: 0 }
    const holdStates = new Map()
    let totalUnits = 0
    for (const note of notes) {
      note.judgement = null
      if (note.type === 'hold') {
        const ticks = []
        const durationMs = Math.round(Number(note.duration) * 1000)
        // Density points every HOLD_DENSITY_MS after the head. A point is only
        // created when its full ±160ms grace deadline is still strictly before
        // the tail: there is no tail judgement, and no pending density LOST can
        // be left to fire after the Hold bar has already ended.
        for (let offset = HOLD_DENSITY_MS; offset < durationMs; offset += HOLD_DENSITY_MS) {
          if (offset + FAR_MS >= durationMs) break
          ticks.push({ time: note.time + offset / 1000, state: 'waiting' })
        }
        holdStates.set(note.index, { active: false, ticks })
        totalUnits += 1 + ticks.length
      } else totalUnits += 1
    }
    let combo = 0
    let maxCombo = 0
    let pending = totalUnits
    let expiryCursor = 0
    const pressed = [false, false, false, false, false, false]

    function score() {
      if (!totalUnits) return 0
      const weighted = counts.critical + counts.perfect + counts.far * 0.5
      return Math.round(10000000 * weighted / totalUnits + counts.critical)
    }

    function award(kind, note, deltaMs, tickTime, out, automatic) {
      counts[kind] += 1
      pending -= 1
      if (kind === 'lost') combo = 0
      else {
        combo += 1
        if (combo > maxCombo) maxCombo = combo
      }
      const event = {
        note: { index: note.index, time: note.time, lane: note.lane, ...(note.type === 'hold' ? { type: 'hold', duration: note.duration } : {}) },
        kind, deltaMs, score: score(), combo,
      }
      if (tickTime !== undefined) { event.holdTick = true; event.tickTime = tickTime }
      if (automatic) {
        if (kind === 'critical') out.critical.push(event)
        else if (kind === 'lost') out.lost.push(event)
      }
      return event
    }

    function resolveHoldTicks(now, out) {
      for (const [index, state] of holdStates) {
        if (!state.active) continue
        const note = notes[index]
        for (const tick of state.ticks) {
          if (tick.state === 'done') continue
          const deltaMs = (now - tick.time) * 1000
          if (deltaMs < -EPS) break
          if (pressed[note.lane]) {
            tick.state = 'done'
            award('critical', note, deltaMs, tick.time, out, true)
          } else if (deltaMs > FAR_MS + EPS) {
            tick.state = 'done'
            award('lost', note, deltaMs, tick.time, out, true)
          } else tick.state = 'pending'
        }
      }
    }

    function expireHeads(now, out) {
      while (expiryCursor < notes.length) {
        const note = notes[expiryCursor]
        const deltaMs = (now - note.time) * 1000
        if (deltaMs <= FAR_MS + EPS) break
        expiryCursor += 1
        if (note.judgement) continue
        note.judgement = 'lost'
        if (note.type === 'hold') {
          // A missed head means the whole hold was never engaged: its head and
          // every density point count as LOST (only CP or LOST exist for holds).
          award('lost', note, deltaMs, undefined, out, true)
          const state = holdStates.get(note.index)
          for (const tick of state.ticks) {
            if (tick.state === 'done') continue
            tick.state = 'done'
            award('lost', note, (now - tick.time) * 1000, tick.time, out, true)
          }
        } else award('lost', note, deltaMs, undefined, out, true)
      }
    }

    function advanceInternal(now) {
      const out = { critical: [], lost: [] }
      if (!Number.isFinite(now)) return out
      // Continuous holding earns density CPs as soon as each point is due.
      // Releasing only becomes LOST if the key is still up at its +160ms edge.
      resolveHoldTicks(now, out)
      expireHeads(now, out)
      return out
    }

    function hit(lane, timeSec) {
      const now = Number(timeSec)
      const out = advanceInternal(now)
      if (!Number.isFinite(now) || !Number.isInteger(lane) || lane < 0 || lane >= 6) return { lost: out.lost, criticalEvents: out.critical, event: null }
      if (pressed[lane]) return { lost: out.lost, criticalEvents: out.critical, event: null }
      pressed[lane] = true
      // Repressing within +160ms of a pending density point earns its CP; gaps
      // between points do not create any judgement at all.
      resolveHoldTicks(now, out)
      let best = null
      let bestAbs = Infinity
      for (const note of notes) {
        if (note.judgement || note.lane !== lane) continue
        const abs = Math.abs((now - note.time) * 1000)
        if (abs > FAR_MS + EPS) continue
        if (abs < bestAbs - 1e-9 || (Math.abs(abs - bestAbs) <= 1e-9 && (!best || note.time < best.time))) {
          best = note
          bestAbs = abs
        }
      }
      if (!best) return { lost: out.lost, criticalEvents: out.critical, event: null }
      const deltaMs = (now - best.time) * 1000
      // A Hold head has only two outcomes: Critical Perfect throughout the
      // ±160ms window, otherwise it will expire as LOST above. No P/F judgement.
      const kind = best.type === 'hold' ? 'critical' : judgement(deltaMs)
      best.judgement = kind
      const event = award(kind, best, deltaMs, undefined, out, false)
      if (best.type === 'hold') {
        const state = holdStates.get(best.index)
        state.active = true
        // If a late-but-valid head press landed after a density point, that
        // accepted hold still earns the elapsed density CP(s).
        for (const tick of state.ticks) {
          if (tick.state === 'done') continue
          if (tick.time > now + EPS) break
          tick.state = 'done'
          award('critical', best, (now - tick.time) * 1000, tick.time, out, true)
        }
      }
      return { lost: out.lost, criticalEvents: out.critical, event }
    }

    function release(lane) {
      if (Number.isInteger(lane) && lane >= 0 && lane < 6) pressed[lane] = false
    }
    function releaseAll() { pressed.fill(false) }

    function result() {
      const value = score()
      return { counts: { ...counts }, score: value, rating: rating(value), maxCombo, total: totalUnits }
    }
    return { advance: advanceInternal, hit, release, releaseAll, result, score, getCombo: () => combo, getPending: () => pending }
  }

  function removeNote(index) {
    const el = noteEls.get(index)
    if (!el) return
    noteEls.delete(index)
    el.remove()
  }

  function clearTransient() {
    for (const el of noteEls.values()) el.remove()
    noteEls.clear()
    fxEl.replaceChildren()
    if (judgeAnimation) { try { judgeAnimation.cancel() } catch (error) { /* ignore */ } judgeAnimation = null }
    judgeEl.textContent = ''
  }

  function renderCombo(value) {
    const count = Math.max(0, Number(value) || 0)
    // The combo overlay is digits only, and starts at 2 as requested. A single
    // hit (1) and reset/miss (0) show nothing, not even a zero placeholder.
    if (count < 2 || !Array.isArray(DATA.assets.comboDigits) || DATA.assets.comboDigits.length < 10) {
      comboEl.hidden = true
      comboEl.replaceChildren()
      return
    }
    const digits = []
    for (const character of String(count)) {
      const image = document.createElement('img')
      image.className = 'combo-digit'
      image.alt = ''
      image.draggable = false
      image.setAttribute('aria-hidden', 'true')
      image.src = DATA.assets.comboDigits[Number(character)]
      digits.push(image)
    }
    comboEl.replaceChildren(...digits)
    comboEl.hidden = false
  }

  function setJacketArtwork(image, note, jacket) {
    const usable = typeof jacket === 'string' && /^data:image\/(?:webp|png|jpeg);base64,/.test(jacket)
    image.onload = () => { image.hidden = false; note.hidden = true }
    image.onerror = () => { image.hidden = true; image.removeAttribute('src'); note.hidden = false }
    if (!usable) {
      image.onload = null
      image.onerror = null
      image.hidden = true
      image.removeAttribute('src')
      note.hidden = false
      return
    }
    note.hidden = true
    image.hidden = false
    image.src = jacket
  }

  function applyPlayBackground(track = activeTrack) {
    const jacket = track && typeof track.jacket === 'string' && /^data:image\/(?:webp|png|jpeg);base64,/.test(track.jacket) ? track.jacket : ''
    const opacity = clamp(backgroundOpacity, BACKGROUND_OPACITY_MIN, BACKGROUND_OPACITY_MAX) / 100
    playBackground.style.opacity = String(opacity)
    playBackground.onload = () => { if (backgroundOpacity > 0) playBackground.hidden = false }
    playBackground.onerror = () => { playBackground.hidden = true; playBackground.removeAttribute('src') }
    if (!jacket || opacity <= 0) {
      playBackground.hidden = true
      if (!jacket) playBackground.removeAttribute('src')
      return
    }
    if (playBackground.getAttribute('src') !== jacket) playBackground.src = jacket
    playBackground.hidden = false
  }

  function updateIntroTransitionMeta(track, activeChart) {
    introTitleEl.textContent = String(track.title || track.name || '未命名')
    introArtistEl.textContent = String(activeChart.artist || track.artist || '')
    const difficulty = String(activeChart.difficulty || '').toUpperCase()
    const level = activeChart.level !== undefined && activeChart.level !== null ? String(activeChart.level) : ''
    // Difficulty type + table constant, e.g. "ABY 11" or "STE 8+".
    introDifficultyEl.textContent = [difficulty, level].filter(Boolean).join(' ')
    setJacketArtwork(introJacketArt, introJacketNote, track.jacket)
  }

  function syncHud() {
    if (!engine) return
    const scoreText = formatScore(engine.score())
    const comboText = String(engine.getCombo())
    if (scoreText !== lastScoreText) { lastScoreText = scoreText; scoreEl.textContent = scoreText }
    if (comboText !== lastComboText) { lastComboText = comboText; renderCombo(engine.getCombo()) }
  }

  function spawnHitFx(kind, lane) {
    if (kind !== 'critical' && kind !== 'perfect' && kind !== 'far') return
    const fx = document.createElement('div')
    fx.className = 'hitfx'
    fx.dataset.kind = kind
    fx.style.left = `${(laneX(lane) * 100).toFixed(3)}%`
    fx.style.top = `${(JUDGE_Y * 100 + 1.6).toFixed(3)}%`
    const ring = document.createElement('span')
    ring.className = 'hitfx-ring'
    fx.appendChild(ring)
    if (kind === 'critical' || kind === 'perfect') {
      const core = document.createElement('span')
      core.className = 'hitfx-core'
      fx.appendChild(core)
    }
    const stars = document.createElement('span')
    stars.className = 'hitfx-stars'
    fx.appendChild(stars)
    fxEl.appendChild(fx)
    const lifetime = kind === 'critical' ? 680 : kind === 'perfect' ? 570 : 420
    window.setTimeout(() => { if (fx.isConnected) fx.remove() }, lifetime)
  }

  function flash(kind, lane) {
    const labels = { critical: 'CRITICAL PERFECT', perfect: 'PERFECT', far: 'FAR', lost: 'LOST' }
    judgeEl.textContent = labels[kind] || ''
    judgeEl.dataset.kind = kind
    try { if (judgeAnimation) judgeAnimation.cancel() } catch (error) { /* ignore */ }
    try {
      judgeAnimation = judgeEl.animate([
        { opacity: 0, transform: 'translate(-50%, -50%) scale(.72) translateY(8px)' },
        { opacity: 1, transform: 'translate(-50%, -50%) scale(1.08) translateY(0)', offset: 0.18 },
        { opacity: 1, transform: 'translate(-50%, -50%) scale(1) translateY(0)', offset: 0.7 },
        { opacity: 0, transform: 'translate(-50%, -64%) scale(.98)' },
      ], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' })
    } catch (error) { judgeAnimation = null }
    if (kind !== 'lost') spawnHitFx(kind, lane)
  }

  function showLost(lost) {
    if (!lost || !lost.length) return
    for (const event of lost) {
      // Interior density misses keep an already-held visual alive until tail;
      // only tap notes and missed hold heads are removed here.
      if (!event.holdTick) removeNote(event.note.index)
    }
    flash('lost')
    syncHud()
  }

  function showHoldCritical(events) {
    if (!events || !events.length) return
    for (const event of events) spawnHitFx('critical', event.note.lane)
    flash('critical', events[events.length - 1].note.lane)
    syncHud()
  }

  function frame() {
    const previewing = status === 'starting' && chart.previewNotesDuringCountdown === true && countdownPreviewStartedAt > 0
    if (status !== 'playing' && !previewing) { raf = 0; return }
    raf = requestAnimationFrame(frame)
    let now = 0
    let judgeNow = 0
    if (previewing) {
      // Song-only visual pre-roll. Slow openings shorten the wall-clock wait
      // (not the song's speed) so the first note is visible from the first
      // frame and still arrives at exactly now=-chart.offset at progress1.
      // Engine.advance/hit stay disabled while status is 'starting'.
      const progress = Math.min(1, (performance.now() - countdownPreviewStartedAt) / Math.max(1, countdownPreviewDurationMs))
      now = countdownPreviewStartNow + (-timeOffset - countdownPreviewStartNow) * progress
      judgeNow = now
    } else if (firstPerfectAudioPending) {
      // Manual-start wait: the song stays paused, while notes keep moving on
      // authored real time so the first Perfect-grade key can arm playback.
      now = firstPerfectWaitSongTime()
      judgeNow = now - judgementDelay
    } else {
      const rawTime = audio ? (Number(audio.currentTime) || 0) : 0
      now = rawTime - timeOffset
      judgeNow = now - judgementDelay
    }
    // The4K track is static for almost the entire song. Re-writing every
    // lane/key transform/opacity/font style on each preview/practice frame
    // forces needless style work at the exact moment the opening notes enter.
    // Only apply when the track-mode mix actually changes (6K transitions).
    const modeMix = mixAt(now)
    if (modeMix !== trackMix) applyTrackMode(modeMix)
    const automatic = previewing ? { critical: [], lost: [] } : engine.advance(judgeNow)
    if (automatic.critical.length) showHoldCritical(automatic.critical)
    if (automatic.lost.length) showLost(automatic.lost)
    // If the opening note was missed (including a Far press), do not leave
    // the player in permanent silence. Once it is impossible to Perfect-hit
    // that note, begin audio at the current authored position and continue.
    if (firstPerfectAudioPending && status === 'playing' && notes.length &&
        now >= notes[0].time + FAR_MS / 1000 + 0.04) {
      startAudioFromFirstPerfect(now)
    }
    const travel = (JUDGE_Y - startY) * fieldHeight
    const flowNow = chartFlow.integralAt(now)
    const flowScale = speed * 0.5
    for (let i = 0; i < notes.length; i += 1) {
      const note = notes[i]
      // Continuous travel fraction = g/2 × ∫nowᵀ n(τ)dτ. Comparing with1 is
      // the variable-speed equivalent of the old (T−now) > 2/g visibility
      // cutoff; for n=1 the numbers are identical.
      const travelFraction = flowScale * (note.flowAreaToHit - flowNow)
      if (travelFraction > 1) break
      let el = noteEls.get(note.index)
      if (note.type === 'hold') {
        const end = note.time + note.duration
        if (now >= end) {
          if (el) removeNote(note.index)
          continue
        }
        if (note.judgement === 'lost' && !el) continue
        if (!el) {
          el = document.createElement('img')
          el.className = 'note note-hold'
          el.src = DATA.assets.hold
          el.alt = ''
          el.draggable = false
          el.decoding = 'async'
          el.setAttribute('aria-hidden', 'true')
          el.style.left = `${(laneX(note.lane) * 100).toFixed(3)}%`
          notesEl.appendChild(el)
          noteEls.set(note.index, el)
        }
        el.style.left = `${(laneX(note.lane) * 100).toFixed(3)}%`
        el.style.width = `${SIX_LANE_CORE.appearance(trackMix).holdWidth.toFixed(2)}%`
        el.style.opacity = '1'
        const heightPx = Math.max(1, flowScale * (note.flowAreaAtTail - note.flowAreaToHit) * travel)
        if (el.dataset.holdHeight !== heightPx.toFixed(1)) {
          el.style.height = `${heightPx.toFixed(1)}px`
          el.dataset.holdHeight = heightPx.toFixed(1)
        }
        // The star at the bottom is the judgement head. Its bottom edge tracks
        // the same falling offset as a tap centre. After the head passes the
        // line, clip that consumed lower portion at the judgement line while
        // the held body stays visible until the tail reaches it.
        const offset = -(travelFraction * travel)
        el.style.transform = `translate3d(-50%, -100%, 0) translate3d(0, ${offset.toFixed(1)}px, 0)`
        const clipped = Math.min(heightPx, Math.max(0, offset))
        el.style.clipPath = clipped > 0 ? `inset(0 0 ${clipped.toFixed(1)}px 0)` : 'none'
        continue
      }
      if (note.judgement) continue
      if (!el) {
        el = document.createElement('img')
        el.className = 'note'
        el.src = DATA.assets.tap
        el.alt = ''
        el.draggable = false
        el.decoding = 'async'
        el.setAttribute('aria-hidden', 'true')
        el.style.left = `${(laneX(note.lane) * 100).toFixed(3)}%`
        el.style.transform = 'translate3d(-50%, -50%, 0)'
        notesEl.appendChild(el)
        noteEls.set(note.index, el)
      }
      el.style.left = `${(laneX(note.lane) * 100).toFixed(3)}%`
      el.style.width = `${SIX_LANE_CORE.appearance(trackMix).tapWidth.toFixed(2)}%`
      el.style.opacity = '1'
      const offset = -(travelFraction * travel)
      el.style.transform = `translate3d(-50%, -50%, 0) translate3d(0, ${offset.toFixed(1)}px, 0)`
    }

    fpsFrames += 1
    const perfNow = performance.now()
    if (!fpsStart) fpsStart = perfNow
    const sampleMs = perfNow - fpsStart
    if (sampleMs >= 500) {
      fpsValue = Math.round(fpsFrames * 1000 / sampleMs)
      fpsMin = Math.min(fpsMin, fpsValue)
      fpsEl.textContent = `${fpsValue} FPS`
      document.title = `${baseTitle} · ${fpsValue} FPS · 最低 ${Number.isFinite(fpsMin) ? fpsMin : fpsValue}`
      fpsFrames = 0
      fpsStart = perfNow
    }

    if (previewing) return

    const endThreshold = Math.max(lastNoteTime + 0.9, durationSec > 0 ? durationSec - 0.25 : 0)
    if (engine.getPending() === 0 && ((audio && audio.ended) || now >= endThreshold)) beginSettlementDelay()
  }

  function readBest() {
    try {
      const raw = JSON.parse(localStorage.getItem(bestKey) || 'null')
      if (raw && Number.isFinite(raw.score)) return raw
      if (activeTrack && String(chart.difficulty || '').toUpperCase() === 'ABY') {
        const legacy = JSON.parse(localStorage.getItem(`dsh-star-pet:rhythm-window-best:${String(activeTrack.id || '')}`) || 'null')
        if (legacy && Number.isFinite(legacy.score)) return legacy
      }
      return null
    } catch (error) { return null }
  }

  function writeBest(value) {
    try { localStorage.setItem(bestKey, JSON.stringify(value)) } catch (error) { /* file-origin storage may be unavailable */ }
  }

  function reportBest(result) {
    if (!DATA.resultUrl) return
    try {
      const url = new URL(DATA.resultUrl)
      url.searchParams.set('trackId', String(activeTrack ? activeTrack.id : ''))
      url.searchParams.set('difficulty', String(chart.difficulty || 'ABY').toUpperCase())
      url.searchParams.set('score', String(result.score))
      const image = new Image()
      image.style.display = 'none'
      image.onload = () => { try { image.remove() } catch (error) { /* ignore */ } }
      image.onerror = () => { try { image.remove() } catch (error) { /* ignore */ } }
      image.src = url.href
      document.body.appendChild(image)
    } catch (error) { /* best-effort local result callback */ }
  }

  function beginSettlementDelay() {
    if (status !== 'playing' || settlementDelayTimer) return
    // The song has ended (audio completed, or its chart-end threshold was
    // reached). Freeze input/gameplay now and keep the final game screen for
    // three seconds before writing the best score and revealing settlement.
    status = 'settling'
    resultActionsReadyAt = Infinity
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    if (engine) engine.releaseAll()
    if (audio) { try { audio.pause() } catch (error) { /* ignore */ } }
    settlementDelayTimer = window.setTimeout(() => {
      settlementDelayTimer = 0
      if (status !== 'settling') return
      finishGame()
    }, SETTLEMENT_DELAY_MS)
  }

  function finishGame() {
    if (status !== 'settling') return
    if (engine) engine.releaseAll()
    hideIntroTransition()
    status = 'result'
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    if (audio) { try { audio.pause() } catch (error) { /* ignore */ } }
    const result = engine.result()
    const cached = readBest()
    const baseline = activeChartEntry && activeChartEntry.best && Number.isFinite(Number(activeChartEntry.best.score)) ? activeChartEntry.best : null
    const previous = !cached ? baseline : !baseline ? cached : (cached.score >= baseline.score ? cached : baseline)
    const isNewBest = !previous || result.score > previous.score
    if (isNewBest) {
      writeBest({ score: result.score, rating: result.rating })
      if (activeChartEntry) activeChartEntry.best = { score: result.score, rating: result.rating }
    }
    reportBest(result)
    clearTransient()
    cancelResultSequence()
    ratingEl.textContent = result.rating
    ratingEl.dataset.rating = result.rating
    ratingEl.classList.remove('is-in')
    resultBadgesEl.classList.remove('is-in')
    badgeFC.hidden = result.counts.lost !== 0
    badgeAP.hidden = !(result.counts.lost === 0 && result.counts.far === 0)
    const resultDifficulty = String(chart.difficulty || '').toUpperCase()
    const resultLevel = chart.level !== undefined && chart.level !== null ? String(chart.level) : ''
    byId('resultLevel').textContent = [resultDifficulty, resultLevel].filter(Boolean).join(' ')
    byId('resultSong').textContent = chart.title ? String(chart.title) : (activeTrack ? String(activeTrack.title || activeTrack.name || '') : '')
    byId('resultArtist').textContent = chart.artist ? String(chart.artist) : (activeTrack && activeTrack.artist ? String(activeTrack.artist) : '')
    byId('resultSpeech').textContent = encouragementFor(result.rating)
    byId('statCritical').textContent = String(result.counts.critical)
    byId('statPerfect').textContent = String(result.counts.perfect)
    byId('statFar').textContent = String(result.counts.far)
    byId('statLost').textContent = String(result.counts.lost)
    resultScoreEl.textContent = '0'
    pauseEl.hidden = true
    gateEl.hidden = true
    resultEl.hidden = false
    // Do not accept a carried-over mouse/touch release or queued activation
    // from the final notes as an immediate click on "再来一次". Retry/exit
    // actions are armed briefly after the settlement overlay is really shown.
    resultActionsReadyAt = performance.now() + RESULT_ACTION_ARM_MS
    playEl.classList.remove('is-paused')
    // Other result information is present from the start. The score counts in
    // first; only after it finishes does the rating (with FC/AP badges) appear.
    const sequence = resultSequence
    const targetScore = result.score
    const startedAt = performance.now()
    const scoreDuration = 950
    const tickScore = (now) => {
      if (sequence !== resultSequence) return
      const progress = Math.min(1, (now - startedAt) / scoreDuration)
      const eased = 1 - Math.pow(1 - progress, 3)
      resultScoreEl.textContent = formatScore(Math.round(targetScore * eased))
      if (progress < 1) {
        resultScoreRaf = requestAnimationFrame(tickScore)
        return
      }
      resultScoreRaf = 0
      resultScoreEl.textContent = formatScore(targetScore)
      ratingEl.classList.add('is-in')
      resultBadgesEl.classList.add('is-in')
    }
    resultScoreRaf = requestAnimationFrame(tickScore)
  }

  function clearFps() {
    fpsFrames = 0
    fpsStart = 0
    fpsValue = 0
    fpsEl.textContent = '-- FPS'
  }

  function cancelStartDelay() {
    if (startDelayTimer) {
      window.clearTimeout(startDelayTimer)
      startDelayTimer = 0
    }
    countdownPreviewStartedAt = 0
    countdownPreviewDurationMs = 0
    countdownPreviewStartNow = 0
  }

  function cancelSettlementDelay() {
    if (settlementDelayTimer) {
      window.clearTimeout(settlementDelayTimer)
      settlementDelayTimer = 0
    }
  }

  function hideIntroTransition() {
    if (introFadeTimer) {
      window.clearTimeout(introFadeTimer)
      introFadeTimer = 0
    }
    introEl.classList.remove('is-visible', 'is-leaving')
    introEl.hidden = true
  }

  function showIntroTransition() {
    if (introFadeTimer) window.clearTimeout(introFadeTimer)
    introEl.hidden = false
    introEl.classList.remove('is-visible', 'is-leaving')
    void introEl.offsetWidth
    introEl.classList.add('is-visible')
    introFadeTimer = window.setTimeout(() => {
      introFadeTimer = 0
      if (!introEl.hidden) introEl.classList.add('is-leaving')
    }, Math.max(0, INTRO_DURATION_MS - INTRO_FADE_MS))
  }

  function startCountdownPreview(durationMs) {
    const endNow = -timeOffset
    let effectiveDurationMs = durationMs
    const realTimeStart = endNow - effectiveDurationMs / 1000
    const first = notes.length ? notes[0] : null
    // frame() has its own local flowScale; this callback runs outside frame(),
    // so derive the authored visual scale here instead of capturing that local.
    const previewFlowScale = speed * 0.5
    if (first && previewFlowScale > 0) {
      const firstFlow = first.flowAreaToHit
      const travelAt = (songTime) => previewFlowScale * (firstFlow - chartFlow.integralAt(songTime))
      // Slow opening flow can keep the first note above the viewport for most
      // of three seconds. Never slow the notes down to hide that: move the
      // wall-clock start forward to the authored top-edge entry instead, so
      // preview movement keeps the normal 1x authored speed and hands over
      // to the waiting/playing clock without a velocity or position jump.
      if (travelAt(endNow) <= 1 && travelAt(realTimeStart) > 1) {
        const targetFlowArea = firstFlow - 1 / previewFlowScale
        let low = realTimeStart
        let high = Math.min(first.time, endNow)
        for (let i = 0; i < 32; i += 1) {
          const middle = (low + high) / 2
          if (chartFlow.integralAt(middle) < targetFlowArea) low = middle
          else high = middle
        }
        effectiveDurationMs = Math.max(1, Math.min(durationMs, (endNow - high) * 1000))
      }
    }
    countdownPreviewStartNow = endNow - effectiveDurationMs / 1000
    countdownPreviewStartedAt = performance.now()
    countdownPreviewDurationMs = effectiveDurationMs
    if (raf) cancelAnimationFrame(raf)
    raf = requestAnimationFrame(frame)
    return effectiveDurationMs
  }

  function cancelFirstPerfectAudioWait() {
    firstPerfectAudioPending = false
    firstPerfectClockStart = 0
    firstPerfectClockSongTime = 0
  }

  function firstPerfectWaitSongTime() {
    const elapsed = firstPerfectClockStart > 0 ? (performance.now() - firstPerfectClockStart) / 1000 : 0
    return firstPerfectClockSongTime + elapsed
  }

  // Opt-in (firstPerfectStartsAudio:true): after the normal countdown/pre-roll
  // reaches the authored start time, keep the lane moving on a real-time clock
  // but leave the song paused. The first note hit graded Critical Perfect or
  // Perfect starts playback at the matching authored song position.
  function beginFirstPerfectAudioWait() {
    firstPerfectAudioPending = true
    firstPerfectClockStart = performance.now()
    firstPerfectClockSongTime = -timeOffset
    // Stop any muted opening warm-up without touching the normal clock logic.
    if (audioWarmupCleanup) audioWarmupCleanup()
    if (audio) {
      try { audio.pause() } catch (error) { /* ignore */ }
      try { audio.currentTime = 0 } catch (error) { /* ignore */ }
    }
    if (!raf) raf = requestAnimationFrame(frame)
  }

  function startAudioFromFirstPerfect(songTime) {
    if (!firstPerfectAudioPending || status !== 'playing' || !audio) return false
    const end = Number.isFinite(audio.duration) && audio.duration > 0
      ? audio.duration
      : (durationSec > 0 ? durationSec : Number.POSITIVE_INFINITY)
    const rawPosition = clamp(songTime + timeOffset, 0, end)
    firstPerfectAudioPending = false
    firstPerfectClockStart = 0
    firstPerfectClockSongTime = 0
    // Start at the audio position that corresponds to this judgement time,
    // not at zero: the authored chart/offset relationship stays unchanged.
    try { audio.currentTime = rawPosition } catch (error) { /* play() reports real failures */ }
    startPlayback()
    return true
  }

  function finishCountdownToPlayback() {
    countdownPreviewStartedAt = 0
    status = 'playing'
    if (chart.firstPerfectStartsAudio === true && notes.length) {
      beginFirstPerfectAudioWait()
      return
    }
    startPlayback()
  }

  function beginCountdown(delayMs = START_DELAY_MS, withIntro = false) {
    cancelStartDelay()
    if (!audio) { status = 'error'; return }
    // A fresh selection shows the purple artwork/title/artist/difficulty intro
    // for 3.8s while the audio loads. Retries keep the existing silent 3s wait.
    if (withIntro) showIntroTransition()
    else hideIntroTransition()
    status = 'starting'
    gateEl.hidden = true
    pauseEl.hidden = true
    resultEl.hidden = true
    playEl.classList.remove('is-paused')
    focusGameSurface()
    const previewRoll = chart.previewNotesDuringCountdown === true
    // Charts opting into preview get BOTH phases: the ordinary artwork/title/artist
    // handoff first, then the existing three-second falling-note pre-roll.
    // This extra wait only delays audio.play(); no chart timestamp or audio
    // clock is shifted or shortened. Retries (withIntro=false) keep only3s.
    const introThenPreview = withIntro && previewRoll
    let countdownWaitMs = delayMs
    if (previewRoll && !introThenPreview) {
      // Opt-in only (previewNotesDuringCountdown): the ordinary silent wait becomes a visible
      // three-second flow pre-roll. Input remains disabled because status is
      // still 'starting'; only frame/rendering runs, never engine.advance/hit.
      countdownWaitMs = startCountdownPreview(delayMs)
    }
    startDelayTimer = window.setTimeout(() => {
      startDelayTimer = 0
      if (status !== 'starting') return
      if (!document.hasFocus()) {
        // Do not start an unattended song. Returning focus will start a fresh
        // silent countdown through startReadyIfFocused().
        hideIntroTransition()
        countdownPreviewStartedAt = 0
        status = 'ready'
        gateEl.hidden = false
        return
      }
      hideIntroTransition()
      if (introThenPreview) {
        // Intro phase finished (INTRO_DURATION_MS). Now run the complete,
        // unchanged3s pre-roll before enabling playback/input. Nothing above
        // or in chart timing changes: this is additional wall-clock wait.
        countdownPreviewStartedAt = 0
        const previewWaitMs = startCountdownPreview(START_DELAY_MS)
        startDelayTimer = window.setTimeout(() => {
          startDelayTimer = 0
          if (status !== 'starting') return
          if (!document.hasFocus()) {
            hideIntroTransition()
            countdownPreviewStartedAt = 0
            status = 'ready'
            gateEl.hidden = false
            return
          }
          finishCountdownToPlayback()
        }, previewWaitMs)
        return
      }
      finishCountdownToPlayback()
    }, countdownWaitMs)
  }

  function startPlayback() {
    if (status !== 'playing' || !audio) return
    // If the muted priming play has not emitted 'playing' yet, pause/rewind/
    // unmute it synchronously before the real play call. Usually it already
    // completed seconds ago during the artwork intro.
    if (audioWarmupCleanup) audioWarmupCleanup()
    let played = null
    try { played = audio.play() } catch (error) { played = null }
    if (played && typeof played.then === 'function') {
      played.then(() => {
        if (status !== 'playing') return
        fpsFrames = 0
        fpsStart = 0
        // Keep the already-running preview→play loop alive across audio.play
        // resolution. There must be no gap between the last preview vsync and
        // the first playing vsync; only start a loop if none exists (resume).
        if (!raf) raf = requestAnimationFrame(frame)
      }).catch(() => {
        if (status !== 'playing') return
        status = 'ready'
        if (raf) cancelAnimationFrame(raf)
        raf = 0
        gateEl.hidden = false
      })
    } else {
      if (!raf) raf = requestAnimationFrame(frame)
    }
  }

  function focusGameSurface() {
    try { playEl.focus({ preventScroll: true }) } catch (error) {
      try { playEl.focus() } catch (ignored) { /* ignore */ }
    }
  }

  function startReadyIfFocused() {
    if (status !== 'ready' || !document.hasFocus()) return false
    beginCountdown()
    return true
  }

  function restartGame(showIntro = false) {
    // Only a fresh picker start passes true. Pause/result buttons must call
    // with no truthy Event, and are valid only in their own state. This keeps
    // a stray click / keyboard-generated click or a late pointer release from
    // turning the end of a song into an unintended immediate retry.
    const freshSelection = showIntro === true
    if (!freshSelection && status !== 'paused' && status !== 'result') return false
    if (status === 'result' && performance.now() < resultActionsReadyAt) return false
    cancelResultSequence()
    cancelStartDelay()
    cancelFirstPerfectAudioWait()
    cancelSettlementDelay()
    hideIntroTransition()
    applyTrackMode(0)
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    const focused = document.hasFocus()
    // Button listeners receive a click Event here, never Boolean true: only
    // startSelectedTrack(true) gets the full artwork transition. Pause/result
    // retry therefore keeps the usual silent three-second wait.
    // Fresh selection always shows the purple artwork/title/artist/difficulty
    // handoff. For charts with previewNotesDuringCountdown this intro is an EXTRA first
    // phase; its three-second pre-roll runs only after the intro has ended.
    const withIntro = showIntro === true && focused
    status = focused ? 'starting' : 'ready'
    clearTransient()
    engine = createEngine()
    renderCursor = 0
    fpsMin = Infinity
    clearFps()
    lastScoreText = '0'
    lastComboText = '0'
    scoreEl.textContent = '0'
    renderCombo(0)
    resultEl.hidden = true
    pauseEl.hidden = true
    gateEl.hidden = focused
    playEl.classList.remove('is-paused')
    document.title = `${baseTitle} · -- FPS`
    if (!audio) { status = 'error'; return }
    try { audio.pause() } catch (error) { /* ignore */ }
    try { audio.currentTime = 0 } catch (error) { /* ignore */ }
    if (focused) {
      beginCountdown(withIntro ? INTRO_DURATION_MS : START_DELAY_MS, withIntro)
    }
    return true
  }

  function pauseGame() {
    if (status !== 'playing') return
    cancelStartDelay()
    hideIntroTransition()
    if (engine) engine.releaseAll()
    if (firstPerfectAudioPending) {
      firstPerfectClockSongTime = firstPerfectWaitSongTime()
      firstPerfectClockStart = 0
    }
    status = 'paused'
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    if (audio) { try { audio.pause() } catch (error) { /* ignore */ } }
    playEl.classList.add('is-paused')
    gateEl.hidden = true
    resultEl.hidden = true
    pauseEl.hidden = false
  }

  function resumeGame() {
    if (status !== 'paused') return
    status = 'playing'
    pauseEl.hidden = true
    playEl.classList.remove('is-paused')
    focusGameSurface()
    clearFps()
    if (firstPerfectAudioPending) {
      firstPerfectClockStart = performance.now()
      if (!raf) raf = requestAnimationFrame(frame)
      return
    }
    startPlayback()
  }

  function updatePickerLabels() {
    const currentSpeed = clamp(pickerSpeed.value, 1, 6.5)
    pickerSpeedValue.textContent = currentSpeed.toFixed(1)
    pickerFall.textContent = `下落时间（n=1） ${(2 / currentSpeed).toFixed(2)} s`
    const currentOffset = Math.round(clamp(pickerOffset.value, -200, 200))
    pickerOffsetValue.textContent = `${currentOffset > 0 ? '+' : ''}${currentOffset} ms`
    pickerOffsetReset.hidden = currentOffset === 0
    const currentTrackSize = clamp(pickerTrackSize.value, TRACK_SIZE_MIN, TRACK_SIZE_MAX)
    pickerTrackSizeValue.textContent = currentTrackSize.toFixed(1)
    trackSize = currentTrackSize
    const currentBackgroundOpacity = Math.round(clamp(pickerBackgroundOpacity.value, BACKGROUND_OPACITY_MIN, BACKGROUND_OPACITY_MAX))
    pickerBackgroundOpacityValue.textContent = `${currentBackgroundOpacity}%`
    backgroundOpacity = currentBackgroundOpacity
    applyPlayBackground()
    try { localStorage.setItem('dsh-star-pet:rhythm-window-settings', JSON.stringify({ speed: currentSpeed, offsetMs: currentOffset, trackSize: currentTrackSize, backgroundOpacity: currentBackgroundOpacity })) } catch (error) { /* ignore */ }
  }

  function chartEntriesFor(track) {
    return track && Array.isArray(track.charts) ? track.charts : []
  }

  function sortChartEntries(a, b) {
    const ai = DIFFICULTY_ORDER.indexOf(a.chart.difficulty)
    const bi = DIFFICULTY_ORDER.indexOf(b.chart.difficulty)
    return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi) || (parseFloat(a.chart.level) || 0) - (parseFloat(b.chart.level) || 0)
  }

  function chartEntryFor(track, difficulty) {
    const wanted = String(difficulty || '').toUpperCase()
    return chartEntriesFor(track).find((entry) => String(entry.chart.difficulty || '').toUpperCase() === wanted) || null
  }

  function rememberDifficulty(trackId, difficulty) {
    try { localStorage.setItem(`dsh-star-pet:rhythm-window-difficulty:${String(trackId || '')}`, String(difficulty || '')) } catch (error) { /* ignore */ }
  }

  function showPickerToast(message, isError = false, duration = 3600) {
    if (pickerToastTimer) window.clearTimeout(pickerToastTimer)
    pickerToast.textContent = message
    pickerToast.classList.toggle('is-error', isError)
    pickerToast.hidden = false
    pickerToastTimer = window.setTimeout(() => { pickerToast.hidden = true; pickerToastTimer = 0 }, duration)
  }

  function chartImportErrorMessage(code) {
    const messages = {
      unsupported_chart_type: '只支持 .jqmg 谱面文件',
      too_large: '谱面文件太大（内嵌音乐也计入上限）',
      bad_json: '不是有效的 JSON 谱面内容',
      bad_format: '不是有效的 .jqmg v1 谱面文件',
      bad_track: '缺少或错误的 trackId',
      missing_title: '没有填写曲名 title',
      missing_artist: '没有填写曲师 artist',
      bad_difficulty: 'difficulty 须为 2–16 位字母、数字、_ 或 -',
      bad_chart: '音符、列数、偏移或等级数据无效',
      duplicate_difficulty: '同一首歌包里出现了重复的难度',
      too_many_difficulties: '同一首歌最多包含 4 个难度谱面',
      song_stamp_mismatch: '歌曲印记 songStamp 缺失，或同一首歌内的难度印记不一致',
      bad_jacket: '曲绘 jacket 必须是内嵌的 WebP/PNG/JPEG base64 图片数据（或留空使用音符♪）',
      bad_audio: '内嵌原曲数据无效、类型不支持或超过音乐大小上限',
      legacy_single_chart: '这是旧版单难度 .jqmg，请用新版单曲合包重新导入',
      unknown_track: '曲包没有内嵌原曲，且 trackId 对不上音乐库里的歌曲',
      write_failed: '写入谱面文件失败',
      bridge_unavailable: '无法连接本机谱面服务，请关闭窗口后重新打开',
      read_failed: '读取所选文件失败',
      import_failed: '导入失败',
    }
    return messages[code] || messages.import_failed
  }

  function applyImportedChart(result) {
    const importedCharts = result && result.charts
    if (!Array.isArray(importedCharts) || !importedCharts.length) return false
    let track = tracks.find((item) => item.id === result.trackId)
    if (!track && typeof result.audioUrl === 'string' && result.audioUrl) {
      track = { id: String(result.trackId || ''), name: String(result.title || '导入歌曲'), title: String(result.title || '导入歌曲'), audioUrl: result.audioUrl, jacket: '', charts: [] }
      if (track.id) tracks.push(track)
    }
    if (!track) return false
    if (typeof result.audioUrl === 'string' && result.audioUrl) track.audioUrl = result.audioUrl
    const previousByDifficulty = new Map((Array.isArray(track.charts) ? track.charts : []).map((entry) => [String(entry.chart.difficulty || '').toUpperCase(), entry]))
    const entries = []
    for (const imported of importedCharts) {
      if (!imported || typeof imported !== 'object' || !Array.isArray(imported.notes)) return false
      const normalized = { ...imported, difficulty: String(imported.difficulty || '').toUpperCase() }
      if (!normalized.difficulty || entries.some((entry) => entry.chart.difficulty === normalized.difficulty)) return false
      const previous = previousByDifficulty.get(normalized.difficulty)
      const knownBest = result.bests && result.bests[normalized.difficulty] ? result.bests[normalized.difficulty] : null
      entries.push({ chart: normalized, best: previous && previous.best ? previous.best : knownBest })
    }
    track.charts = entries.sort(sortChartEntries)
    const first = track.charts[0]
    if (first && first.chart.title) track.title = String(first.chart.title)
    if (!first) return false
    track.jacket = typeof result.jacket === 'string' ? result.jacket : ''
    selectedTrackId = track.id
    if (!chartEntryFor(track, selectedDifficulty)) selectedDifficulty = first.chart.difficulty
    rememberDifficulty(track.id, selectedDifficulty)
    return true
  }

  async function importJqmgFile(file) {
    if (!/\.jqmg$/i.test(String(file && file.name || ''))) return { ok: false, code: 'unsupported_chart_type' }
    if (!DATA.chartImportUrl) return { ok: false, code: 'bridge_unavailable' }
    let text
    try { text = await file.text() } catch (error) { return { ok: false, code: 'read_failed' } }
    try {
      const target = new URL(DATA.chartImportUrl)
      target.searchParams.set('name', file.name)
      const response = await fetch(target.href, {
        method: 'POST', cache: 'no-store', headers: { 'content-type': 'text/plain;charset=utf-8' }, body: text,
      })
      let data = null
      try { data = await response.json() } catch (error) { data = null }
      if (!response.ok || !data || data.ok !== true) return { ok: false, code: data && data.error || 'import_failed' }
      return { ok: true, data }
    } catch (error) { return { ok: false, code: 'bridge_unavailable' } }
  }

  async function handleImportedFiles(fileList) {
    const files = Array.from(fileList || [])
    if (!files.length || chartImportBusy) return
    chartImportBusy = true
    pickerImport.disabled = true
    const originalLabel = pickerImport.textContent
    pickerImport.textContent = '导入中…'
    let importedCount = 0
    let lastLabel = ''
    const failures = []
    try {
      for (const file of files) {
        const result = await importJqmgFile(file)
        if (!result.ok) {
          failures.push(`${file.name}：${chartImportErrorMessage(result.code)}`)
          continue
        }
        if (applyImportedChart(result.data)) {
          importedCount += 1
          const importedTitle = result.data.title || (result.data.charts && result.data.charts[0] && result.data.charts[0].title) || '歌曲'
          const importedDifficulties = result.data.charts.map((chart) => chart.difficulty).join(' / ')
          lastLabel = `${importedTitle} · ${importedDifficulties}`
        } else failures.push(`${file.name}：导入返回的数据不完整`)
      }
    } finally {
      chartImportBusy = false
      pickerImport.disabled = false
      pickerImport.textContent = originalLabel
      pickerImportInput.value = ''
    }
    if (importedCount > 0) renderPicker()
    if (failures.length) {
      const prefix = importedCount > 0 ? `已导入 ${importedCount} 首歌曲；` : '导入失败：'
      showPickerToast(`${prefix}${failures[0]}${failures.length > 1 ? `（另有 ${failures.length - 1} 项失败）` : ''}`, true, 7000)
    } else if (importedCount > 0) {
      showPickerToast(`已导入歌曲：${lastLabel}${importedCount > 1 ? ` 等 ${importedCount} 首` : ''}`, false, 4200)
    }
  }

  async function openChartFolder() {
    if (!DATA.chartFolderUrl) { showPickerToast('无法打开谱面文件夹，请重新打开窗口后再试。', true, 4200); return }
    pickerFiles.disabled = true
    try {
      const response = await fetch(DATA.chartFolderUrl, { method: 'POST', cache: 'no-store' })
      let data = null
      try { data = await response.json() } catch (error) { data = null }
      if (!response.ok || !data || data.ok !== true) throw new Error('open_failed')
      showPickerToast('已打开谱面文件夹', false, 2600)
    } catch (error) {
      showPickerToast('无法打开谱面文件夹，请重新打开窗口后再试。', true, 4200)
    } finally { pickerFiles.disabled = false }
  }

  function preferredDifficulty(track) {
    const entries = chartEntriesFor(track)
    if (!entries.length) return null
    let saved = ''
    try { saved = localStorage.getItem(`dsh-star-pet:rhythm-window-difficulty:${String(track.id || '')}`) || '' } catch (error) { saved = '' }
    const remembered = chartEntryFor(track, saved)
    return remembered ? remembered.chart.difficulty : entries[0].chart.difficulty
  }

  function savePickerSortSettings() {
    try { localStorage.setItem(PICKER_SORT_STORAGE_KEY, JSON.stringify({ mode: pickerSortMode, direction: pickerSortDirection })) } catch (error) { /* ignore */ }
  }

  function loadPickerSortSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(PICKER_SORT_STORAGE_KEY) || 'null')
      if (saved && typeof saved === 'object') {
        pickerSortMode = PICKER_SORT_CORE.normalizeMode(saved.mode)
        pickerSortDirection = PICKER_SORT_CORE.normalizeDirection(saved.direction)
      }
    } catch (error) { /* ignore malformed/blocked local preferences */ }
  }

  function updatePickerSortControls() {
    pickerSort.value = PICKER_SORT_CORE.normalizeMode(pickerSortMode)
    const descending = pickerSortDirection === 'desc'
    const current = descending ? '倒序' : '正序'
    const next = descending ? '正序' : '倒序'
    pickerSortDirectionButton.dataset.direction = pickerSortDirection
    pickerSortDirectionButton.textContent = `${current} ${descending ? '↓' : '↑'}`
    pickerSortDirectionButton.title = `当前${current}，点击切换为${next}`
    pickerSortDirectionButton.setAttribute('aria-label', `排序方向：${current}，点击切换为${next}`)
  }

  function orderedPickerTracks() {
    const records = tracks.map((track) => {
      const entries = chartEntriesFor(track)
      // Level follows the badge actually shown in the left row. Best score is
      // deliberately exact-difficulty: changing the shared difficulty must
      // re-rank songs using that difficulty's own score (missing = no score).
      const shown = chartEntryFor(track, selectedDifficulty) || entries[0] || null
      const selectedEntry = chartEntryFor(track, selectedDifficulty)
      return {
        track,
        title: String(track.title || track.name || '未命名'),
        level: shown && shown.chart ? shown.chart.level : null,
        bestScore: selectedEntry && selectedEntry.best ? selectedEntry.best.score : null,
      }
    })
    return PICKER_SORT_CORE.sortRecords(records, { mode: pickerSortMode, direction: pickerSortDirection }).map((record) => record.track)
  }

  function revealSelectedPickerSong() {
    const chosen = pickerSongs.querySelector('.picker-song.is-selected')
    if (chosen && typeof chosen.scrollIntoView === 'function') chosen.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  function setPickerSettingsOpen(open) {
    pickerSettings.hidden = !open
    pickerGear.setAttribute('aria-expanded', open ? 'true' : 'false')
  }

  function selectTrack(track, options = {}) {
    if (!track) return
    selectedTrackId = track.id
    // The chosen difficulty is shared by the whole song list preview. Switching
    // songs keeps it whenever that song has the same difficulty; an imported or
    // partial chart set without it falls back to that song's own preference.
    if (!chartEntryFor(track, selectedDifficulty)) selectedDifficulty = preferredDifficulty(track)
    renderPicker()
    if (options.reveal) revealSelectedPickerSong()
  }

  function chooseRandomTrack() {
    // Random selection is only useful when it lands on a playable song. Never
    // auto-start: it only changes the selection, difficulty stays shared.
    const playable = tracks.filter((track) => Boolean(track.audioUrl) && chartEntriesFor(track).some((entry) => entry && entry.chart))
    if (!playable.length) {
      showPickerToast('没有可随机游玩的曲目，请先导入谱面。', true, 2600)
      return
    }
    const fresh = playable.length > 1 ? playable.filter((track) => track.id !== selectedTrackId) : playable
    const pool = fresh.length ? fresh : playable
    selectTrack(pool[Math.floor(Math.random() * pool.length)], { reveal: true })
  }

  function renderDifficultyChoices(track, selectedEntry) {
    pickerDifficulties.replaceChildren()
    if (!track) return
    for (const entry of chartEntriesFor(track)) {
      const difficulty = entry.chart.difficulty
      const button = document.createElement('button')
      button.type = 'button'
      button.className = `picker-difficulty${selectedEntry === entry ? ' is-selected' : ''}`
      button.dataset.difficulty = difficulty
      button.setAttribute('role', 'radio')
      button.setAttribute('aria-checked', selectedEntry === entry ? 'true' : 'false')
      const code = document.createElement('span')
      code.className = 'picker-difficulty-code'
      code.textContent = difficulty
      const meta = document.createElement('span')
      meta.className = 'picker-difficulty-meta'
      const level = document.createElement('span')
      level.className = 'picker-difficulty-level'
      level.textContent = `Lv.${entry.chart.level}`
      meta.appendChild(level)
      if (entry.best && Number.isFinite(Number(entry.best.score))) {
        // Keep the buttons clean (difficulty + table level only). The detailed
        // per-difficulty best stays available to pointer users as a tooltip;
        // the selected difficulty's best is already visible in the left list.
        button.title = `最高 ${entry.best.rating || rating(Number(entry.best.score))} · ${formatScore(entry.best.score)}`
      }
      button.appendChild(code)
      button.appendChild(meta)
      button.addEventListener('click', () => {
        selectedDifficulty = difficulty
        rememberDifficulty(track.id, difficulty)
        renderPicker()
        revealSelectedPickerSong()
        // Best-score sorting may move the selected row when difficulty changes.
      })
      pickerDifficulties.appendChild(button)
    }
  }

  function renderPicker() {
    const scrollTop = pickerSongs.scrollTop
    pickerSongs.replaceChildren()
    if (!tracks.length) {
      const empty = document.createElement('div')
      empty.className = 'picker-empty'
      empty.textContent = '音乐库里还没有歌，请先在 DSH 的音乐库里导入歌曲。'
      pickerSongs.appendChild(empty)
    }
    for (const track of orderedPickerTracks()) {
      const entries = chartEntriesFor(track)
      // Every row previews the currently chosen difficulty for its own song.
      // The left pane is for picking songs only: no best rating/score here.
      const chosen = chartEntryFor(track, selectedDifficulty) || entries[0] || null
      const rowChart = chosen ? chosen.chart : null
      const button = document.createElement('button')
      button.type = 'button'
      button.className = `picker-song${track.id === selectedTrackId ? ' is-selected' : ''}`
      button.setAttribute('role', 'option')
      button.setAttribute('aria-selected', track.id === selectedTrackId ? 'true' : 'false')
      const icon = document.createElement('span')
      icon.className = 'picker-song-icon'
      icon.setAttribute('aria-hidden', 'true')
      if (typeof track.jacket === 'string' && track.jacket) {
        const artwork = document.createElement('img')
        artwork.className = 'picker-song-art'
        artwork.alt = ''
        artwork.draggable = false
        artwork.src = track.jacket
        artwork.addEventListener('error', () => { artwork.remove(); icon.textContent = '♪' }, { once: true })
        icon.appendChild(artwork)
      } else icon.textContent = '♪'
      const info = document.createElement('span')
      info.className = 'picker-song-info'
      const name = document.createElement('strong')
      name.className = 'picker-song-name'
      name.title = String(track.name || track.title || '')
      name.textContent = String(track.title || track.name || '未命名')
      info.appendChild(name)
      if (!rowChart) {
        const missing = document.createElement('span')
        missing.className = 'picker-tag-none'
        missing.textContent = '无谱面'
        info.appendChild(missing)
      }
      button.appendChild(icon)
      button.appendChild(info)
      if (rowChart) {
        const level = document.createElement('span')
        level.className = 'picker-song-level'
        level.setAttribute('aria-hidden', 'true')
        level.textContent = String(rowChart.level)
        button.appendChild(level)
      }
      button.addEventListener('click', () => selectTrack(track))
      pickerSongs.appendChild(button)
    }
    const selected = tracks.find((track) => track.id === selectedTrackId) || null
    let selectedEntry = selected ? (chartEntryFor(selected, selectedDifficulty) || chartEntriesFor(selected)[0] || null) : null
    if (selectedEntry) selectedDifficulty = selectedEntry.chart.difficulty
    pickerName.textContent = selected ? String(selected.title || selected.name || '未命名') : '还没有选歌'
    pickerLevel.textContent = selected ? (selectedEntry ? `Lv.${selectedEntry.chart.level}` : '无谱面') : ''
    const hasBest = Boolean(selectedEntry && selectedEntry.best && Number.isFinite(Number(selectedEntry.best.score)))
    pickerBest.hidden = !hasBest
    if (hasBest) pickerBest.textContent = `最高 ${selectedEntry.best.rating || rating(Number(selectedEntry.best.score))} · ${formatScore(selectedEntry.best.score)}`
    pickerMaxScore.hidden = !selectedEntry
    pickerMaxScore.classList.toggle('has-score', hasBest)
    const bestRating = hasBest ? String(selectedEntry.best.rating || rating(Number(selectedEntry.best.score))) : '—'
    const bestScore = hasBest ? formatScore(selectedEntry.best.score) : '—'
    pickerMaxRating.textContent = bestRating
    pickerMaxScoreValue.textContent = bestScore
    pickerMaxScore.setAttribute('aria-label', `MAXSCORE ${bestRating} ${bestScore}`)
    setJacketArtwork(pickerJacketImg, pickerJacketNote, selected ? selected.jacket : '')
    pickerStart.disabled = !(selected && selectedEntry && selectedEntry.chart && selected.audioUrl)
    renderDifficultyChoices(selected, selectedEntry)
    pickerSongs.scrollTop = scrollTop
  }

  function warmOpeningAudio(target) {
    // Charts with previewNotesDuringCountdown have an artwork intro before preview. Use that
    // otherwise idle time to let the browser actually start the media
    // pipeline while muted, then immediately pause/rewind it. The official
    // audio.play() later reuses this already-primed element, avoiding the
    // 0.x-second no-sound/no-motion wait while a cold Audio would start.
    if (!target || chart.previewNotesDuringCountdown !== true) return
    let cleaned = false
    const cleanup = () => {
      if (cleaned) return
      cleaned = true
      try { target.removeEventListener('playing', onPlaying) } catch (error) { /* ignore */ }
      if (audio === target) {
        try { if (!target.paused) target.pause() } catch (error) { /* ignore */ }
        try { target.currentTime = 0 } catch (error) { /* ignore */ }
        target.muted = false
      }
      if (audioWarmupCleanup === cleanup) audioWarmupCleanup = null
    }
    const onPlaying = () => { if (audio === target) cleanup() }
    audioWarmupCleanup = cleanup
    target.addEventListener('playing', onPlaying)
    target.muted = true
    try {
      const primed = target.play()
      if (primed && typeof primed.catch === 'function') primed.catch(() => { if (audio === target) cleanup() })
    } catch (error) { if (audio === target) cleanup() }
  }

  function startSelectedTrack() {
    const track = tracks.find((item) => item.id === selectedTrackId)
    if (!track || !track.audioUrl) return
    const entry = chartEntryFor(track, selectedDifficulty) || chartEntriesFor(track)[0] || null
    if (!entry || !entry.chart) return
    setPickerSettingsOpen(false)
    activeTrack = track
    activeChartEntry = entry
    chart = entry.chart
    updateScoreboardMeta(track, chart)
    updateIntroTransitionMeta(track, chart)
    selectedDifficulty = chart.difficulty
    rememberDifficulty(track.id, chart.difficulty)
    speed = clamp(pickerSpeed.value, 1, 6.5)
    offsetMs = Math.round(clamp(pickerOffset.value, -200, 200))
    trackSize = clamp(pickerTrackSize.value, TRACK_SIZE_MIN, TRACK_SIZE_MAX)
    judgementDelay = offsetMs / 1000
    fallSeconds = 2 / speed
    chartFlow = FLOW_SPEED_CORE.createFlowProfile({ coefficient: chart.flowSpeed, nodes: chart.flowSpeedNodes })
    timeOffset = Number(chart.offset) || 0
    durationSec = Number(chart.durationSec) || 0
    const columns = chart.columns === 6 ? 6 : 4
    trackTransitions = columns === 6 ? SIX_LANE_CORE.normalizeTransitions(chart.trackTransitions) : []
    notes = (Array.isArray(chart.notes) ? chart.notes : [])
      .map((note) => {
        const time = Number(note.time)
        const lane = Number(note.lane)
        if (!Number.isFinite(time) || time < 0 || !Number.isInteger(lane) || lane < 0 || lane >= columns) return null
        if (note.type === 'hold') {
          const duration = Number(note.duration)
          if (!Number.isFinite(duration) || duration <= 0 || duration > 30) return null
          return { time, lane, type: 'hold', duration }
        }
        return { time, lane }
      })
      .filter(Boolean)
      .sort((a, b) => a.time - b.time || a.lane - b.lane)
      .map((note, index) => {
        const flowAreaToHit = chartFlow.integralAt(note.time)
        return {
          ...note, index, judgement: null, flowAreaToHit,
          ...(note.type === 'hold' ? { flowAreaAtTail: chartFlow.integralAt(note.time + note.duration) } : {}),
        }
      })
    lastNoteTime = notes.reduce((latest, note) => Math.max(latest, note.time + (note.type === 'hold' ? note.duration : 0)), 0)
    const level = chart.level !== undefined ? chart.level : ''
    baseTitle = `${String(track.title || track.name || '节奏游戏')}${level !== '' ? ` · Lv.${level}` : ''}`
    bestKey = `dsh-star-pet:rhythm-window-best:${String(track.id || '')}:${String(chart.difficulty || 'ABY').toUpperCase()}`
    if (audio) { try { audio.pause() } catch (error) { /* ignore */ } }
    try { audio = new Audio(track.audioUrl) } catch (error) { audio = null }
    if (audio) {
      audio.preload = 'auto'
      try { audio.load() } catch (error) { /* preload is best-effort; play() reports real errors */ }
    }
    pickerEl.hidden = true
    playEl.hidden = false
    layout()
    restartGame(true)
    warmOpeningAudio(audio)
  }

  function updateScoreboardMeta(track, activeChart) {
    scoreTitleEl.textContent = String(track.title || track.name || '未命名')
    const difficulty = String(activeChart.difficulty || '').toUpperCase()
    const level = activeChart.level !== undefined && activeChart.level !== null ? String(activeChart.level) : ''
    scoreDifficultyEl.textContent = [difficulty, level].filter(Boolean).join(' ')
    setJacketArtwork(scoreJacketArt, scoreJacketNote, track.jacket)
    applyPlayBackground(track)
  }

  function exitToPicker() {
    if (audioWarmupCleanup) audioWarmupCleanup()
    cancelResultSequence()
    cancelStartDelay()
    cancelFirstPerfectAudioWait()
    cancelSettlementDelay()
    hideIntroTransition()
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    if (audio) { try { audio.pause() } catch (error) { /* ignore */ } }
    clearTransient()
    pauseEl.hidden = true
    resultEl.hidden = true
    gateEl.hidden = true
    playEl.classList.remove('is-paused')
    playEl.hidden = true
    status = 'picking'
    document.title = '一起去打歌'
    pickerEl.hidden = false
    renderPicker()
    updatePickerLabels()
  }

  function exitWindow() {
    cancelResultSequence()
    cancelStartDelay()
    cancelFirstPerfectAudioWait()
    cancelSettlementDelay()
    hideIntroTransition()
    try { if (raf) cancelAnimationFrame(raf) } catch (error) { /* ignore */ }
    try { if (audio) audio.pause() } catch (error) { /* ignore */ }
    try { window.open('', '_self'); window.close() } catch (error) { /* ignore */ }
    window.setTimeout(() => {
      try { if (!window.closed) { document.title = '已退出节奏游戏'; pickerEl.hidden = true; playEl.style.display = 'none'; pauseEl.hidden = true; resultEl.hidden = true; gateEl.hidden = true; document.body.style.background = '#090617' } } catch (error) { /* ignore */ }
    }, 240)
  }

  byId('resume').addEventListener('click', resumeGame)
  byId('retry').addEventListener('click', () => {
    if (status !== 'paused') return
    restartGame(false)
  })
  byId('exit').addEventListener('click', exitToPicker)
  byId('resultRetry').addEventListener('click', () => {
    if (status !== 'result' || performance.now() < resultActionsReadyAt) return
    restartGame(false)
  })
  byId('resultExit').addEventListener('click', exitToPicker)
  byId('pickerClose').addEventListener('click', exitWindow)
  byId('pickerStart').addEventListener('click', startSelectedTrack)
  pickerRandom.addEventListener('click', chooseRandomTrack)
  pickerSort.addEventListener('change', () => {
    pickerSortMode = PICKER_SORT_CORE.normalizeMode(pickerSort.value)
    savePickerSortSettings()
    updatePickerSortControls()
    renderPicker()
    revealSelectedPickerSong()
  })
  pickerSortDirectionButton.addEventListener('click', () => {
    pickerSortDirection = pickerSortDirection === 'desc' ? 'asc' : 'desc'
    savePickerSortSettings()
    updatePickerSortControls()
    renderPicker()
    revealSelectedPickerSong()
  })
  pickerImport.addEventListener('click', () => { if (!chartImportBusy) pickerImportInput.click() })
  pickerImportInput.addEventListener('change', () => { void handleImportedFiles(pickerImportInput.files) })
  pickerFiles.addEventListener('click', () => { void openChartFolder() })
  pickerGear.addEventListener('click', () => {
    setPickerSettingsOpen(pickerSettings.hidden)
  })
  document.addEventListener('pointerdown', (event) => {
    if (pickerSettings.hidden) return
    if (pickerGear.contains(event.target) || pickerSettings.contains(event.target)) return
    setPickerSettingsOpen(false)
  })
  pickerSpeed.addEventListener('input', updatePickerLabels)
  pickerOffset.addEventListener('input', updatePickerLabels)
  pickerTrackSize.addEventListener('input', updatePickerLabels)
  pickerBackgroundOpacity.addEventListener('input', updatePickerLabels)
  pickerOffsetReset.addEventListener('click', () => {
    pickerOffset.value = '0'
    updatePickerLabels()
  })
  gateEl.addEventListener('click', () => {
    if (status !== 'ready') return
    beginCountdown()
  })

  function pressLane(lane) {
    if (status === 'ready') {
      // The window just opened (or gained focus): the first physical key/tap
      // enters the track screen, then waits the silent three seconds before play.
      beginCountdown()
      return
    }
    if (status !== 'playing' || !engine || !SIX_LANE_CORE.outerLaneAllowed(lane, trackMix)) return
    keyEls[lane].classList.add('is-active')
    window.setTimeout(() => keyEls[lane].classList.remove('is-active'), 95)
    const rawTime = audio ? (Number(audio.currentTime) || 0) : 0
    const songNow = firstPerfectAudioPending ? firstPerfectWaitSongTime() : rawTime - timeOffset
    const now = songNow - judgementDelay
    const outcome = engine.hit(lane, now)
    if (outcome.criticalEvents.length) showHoldCritical(outcome.criticalEvents)
    if (outcome.lost.length) showLost(outcome.lost)
    if (outcome.event) {
      // A Hold stays visible and clipped behind the judge line until its tail;
      // only taps are removed on their single hit.
      if (outcome.event.note.type !== 'hold') removeNote(outcome.event.note.index)
      flash(outcome.event.kind, lane)
      syncHud()
      // Critical Perfect and Perfect are both top-grade "Perfect" hits.
      // Only an actual note hit can arm audio; empty taps and Far/Lost do not.
      if (firstPerfectAudioPending && (outcome.event.kind === 'critical' || outcome.event.kind === 'perfect')) {
        startAudioFromFirstPerfect(songNow)
      }
    }
  }

  function releaseLane(lane) {
    if (engine) engine.release(lane)
    if (keyEls[lane]) keyEls[lane].classList.remove('is-active')
  }

  for (const [lane, el] of keyEls.entries()) {
    el.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      event.preventDefault()
      event.stopPropagation()
      try { el.setPointerCapture(event.pointerId) } catch (error) { /* ignore */ }
      pressLane(lane)
    })
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      el.addEventListener(name, () => releaseLane(lane))
    }
  }
  petImg.addEventListener('pointerdown', (event) => {
    event.preventDefault()
    focusGameSurface()
    if (status === 'playing') pauseGame()
  })

  function laneForEvent(event) {
    const byCode = KEY_CODES.indexOf(event.code)
    if (byCode >= 0) return byCode
    const key = String(event.key || '')
    if (key.length === 1) {
      const byKey = KEY_LABELS.indexOf(key.toUpperCase())
      if (byKey >= 0) return byKey
    }
    // Some IME/composition paths report a legacy keyCode but no code/key.
    const legacy = Number(event.keyCode || event.which)
    if (legacy === 68) return 0
    if (legacy === 70) return 1
    if (legacy === 74) return 2
    if (legacy === 75) return 3
    return -1
  }

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Escape' || event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      if (event.repeat) return
      if (status === 'playing') pauseGame()
      else if (status === 'paused') resumeGame()
      else if (status === 'result') exitToPicker()
      else if (status === 'picking') {
        if (!pickerSettings.hidden) setPickerSettingsOpen(false)
        else exitWindow()
      }
      else if (status === 'ready') {
        beginCountdown()
      }
      return
    }
    if (status !== 'playing' && status !== 'ready') return
    const lane = laneForEvent(event)
    if (lane < 0) return
    event.preventDefault()
    event.stopPropagation()
    if (event.repeat) return
    pressLane(lane)
  }, true)
  window.addEventListener('keyup', (event) => {
    const lane = laneForEvent(event)
    if (lane >= 0) releaseLane(lane)
  }, true)
  keyEls.forEach((el) => el.addEventListener('contextmenu', (event) => event.preventDefault()))

  // Keep a Chinese IME from turning game keys into a composition/candidate box.
  function stopImeComposition(event) {
    try { event.preventDefault(); event.stopPropagation() } catch (error) { /* ignore */ }
    try { const selection = window.getSelection(); if (selection) selection.removeAllRanges() } catch (error) { /* ignore */ }
    focusGameSurface()
  }
  document.addEventListener('compositionstart', stopImeComposition, true)
  document.addEventListener('compositionupdate', stopImeComposition, true)
  document.addEventListener('compositionend', () => focusGameSurface(), true)
  playEl.addEventListener('beforeinput', (event) => event.preventDefault(), true)
  playEl.addEventListener('pointerdown', () => {
    if (status === 'ready') startReadyIfFocused()
    else if (status === 'playing') focusGameSurface()
  }, true)
  window.addEventListener('focus', () => {
    if (status === 'picking' || status === 'result' || status === 'paused' || status === 'settling') return
    focusGameSurface()
    startReadyIfFocused()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (status === 'playing') pauseGame()
      return
    }
    if (status === 'picking' || status === 'result' || status === 'paused' || status === 'settling') return
    focusGameSurface()
    startReadyIfFocused()
  })
  window.addEventListener('beforeunload', () => {
    cancelStartDelay()
    cancelSettlementDelay()
    hideIntroTransition()
    if (raf) cancelAnimationFrame(raf)
    if (audio) { try { audio.pause() } catch (error) { /* ignore */ } }
  })

  pickerCard.style.backgroundImage = `url("${DATA.assets.wallpaper}")`
  pickerSpeed.value = String(speed)
  pickerOffset.value = String(offsetMs)
  pickerTrackSize.value = String(trackSize)
  pickerBackgroundOpacity.value = String(backgroundOpacity)
  try {
    const saved = JSON.parse(localStorage.getItem('dsh-star-pet:rhythm-window-settings') || 'null')
    if (saved && Number.isFinite(Number(saved.speed))) pickerSpeed.value = String(clamp(saved.speed, 1, 6.5))
    if (saved && Number.isFinite(Number(saved.offsetMs))) pickerOffset.value = String(Math.round(clamp(saved.offsetMs, -200, 200)))
    if (saved && Number.isFinite(Number(saved.trackSize))) {
      const savedSize = Math.round(clamp(saved.trackSize, TRACK_SIZE_MIN, TRACK_SIZE_MAX) * 10) / 10
      // Migrate the old factory default 4.0 to the larger new default; keep
      // other explicit user sizes (including 4.0 once they choose it again).
      pickerTrackSize.value = String(savedSize === 4 ? TRACK_SIZE_DEFAULT : savedSize)
    }
    if (saved && Number.isFinite(Number(saved.backgroundOpacity))) pickerBackgroundOpacity.value = String(Math.round(clamp(saved.backgroundOpacity, BACKGROUND_OPACITY_MIN, BACKGROUND_OPACITY_MAX)))
  } catch (error) { /* ignore */ }
  loadPickerSortSettings()
  updatePickerSortControls()
  selectedTrackId = (DATA.initialTrackId && tracks.some((track) => track.id === DATA.initialTrackId))
    ? DATA.initialTrackId
    : ((tracks.find((track) => chartEntriesFor(track).length && track.audioUrl) || tracks[0] || {}).id || null)
  selectedDifficulty = tracks.find((track) => track.id === selectedTrackId) ? preferredDifficulty(tracks.find((track) => track.id === selectedTrackId)) : null
  status = 'picking'
  updatePickerLabels()
  renderPicker()
})()
