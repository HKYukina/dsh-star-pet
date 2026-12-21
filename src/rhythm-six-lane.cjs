/* Star Pet rhythm core: optional temporary 6K lane mode (browser + Node).
 *
 * This file is part of the game runtime, not a song chart. A chart with
 * columns:6 and trackTransitions opts in; every ordinary 4K chart is unchanged.
 * Browser: rhythm-window-host.js inlines this file before rhythm-window.js and
 * exposes the immutable API as globalThis.StarPetSixLane.
 */
(function attachSixLaneCore(root, factory) {
  const api = factory()
  if (typeof module === 'object' && module.exports) module.exports = api
  if (root) Object.defineProperty(root, 'StarPetSixLane', { value: api, enumerable: true, writable: false, configurable: false })
})(typeof globalThis !== 'undefined' ? globalThis : this, function makeSixLaneCore() {
  'use strict'
  // Engine lane order is D,F,J,K,S,L. Visually S is outer-left and L outer-right.
  const FOUR_LANE_X = Object.freeze([0.260, 0.420, 0.583, 0.744])
  const SIX_LANE_INNER_X = Object.freeze([0.284, 0.428, 0.572, 0.716])
  const SIX_LANE_OUTER_X = Object.freeze([0.140, 0.860])
  const KEY_BINDINGS = Object.freeze([
    Object.freeze({ code: 'KeyD', label: 'D', lane: 0 }),
    Object.freeze({ code: 'KeyF', label: 'F', lane: 1 }),
    Object.freeze({ code: 'KeyJ', label: 'J', lane: 2 }),
    Object.freeze({ code: 'KeyK', label: 'K', lane: 3 }),
    Object.freeze({ code: 'KeyS', label: 'S', lane: 4 }),
    Object.freeze({ code: 'KeyL', label: 'L', lane: 5 }),
  ])
  const KEY_CODES = Object.freeze(KEY_BINDINGS.map((entry) => entry.code))
  const KEY_LABELS = Object.freeze(KEY_BINDINGS.map((entry) => entry.label))
  const FINAL_SIX_SCALE = 0.84

  const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || 0))

  /** Validate/sanitize chart transition metadata. Starts on4, alternates 4↔6. */
  function normalizeTransitions(value) {
    if (!Array.isArray(value)) return []
    const out = []
    let current = 4
    let previousEnd = -1
    for (const item of value) {
      if (!item || typeof item !== 'object') continue
      const time = Number(item.time)
      const duration = Number(item.duration)
      const to = Number(item.to)
      if (!Number.isFinite(time) || time < 0 || !Number.isFinite(duration) || duration <= 0) continue
      if ((to !== 4 && to !== 6) || to === current || time < previousEnd) continue
      out.push(Object.freeze({ time, to, duration }))
      previousEnd = time + duration
      current = to
    }
    return Object.freeze(out)
  }

  /** Four-lane occupancy weight: 0 at start, linearly interpolated, 1 at full6K. */
  function mixAt(transitions, time) {
    let mix = 0
    for (const transition of transitions || []) {
      if (time < transition.time) break
      const target = transition.to === 6 ? 1 : 0
      if (time < transition.time + transition.duration) {
        return mix + (target - mix) * clamp((time - transition.time) / transition.duration, 0, 1)
      }
      mix = target
    }
    return mix
  }

  /** Horizontal position in field coordinates for engine lane0..5 at a mix. */
  function laneX(lane, mix) {
    const w = clamp(mix, 0, 1)
    if (lane < 4) return FOUR_LANE_X[lane] + (SIX_LANE_INNER_X[lane] - FOUR_LANE_X[lane]) * w
    return SIX_LANE_OUTER_X[lane === 4 ? 0 : 1]
  }

  /** Render geometry/art appearance. At mix>=1 the scale is exactly fixed0.84. */
  function appearance(mix) {
    const w = clamp(mix, 0, 1)
    return Object.freeze({
      mix: w,
      lanes: w <= 0.0001 ? '4' : w >= 0.9999 ? '6' : '4-6',
      fieldScale: w >= 1 ? FINAL_SIX_SCALE : 1 - 0.16 * w,
      art4Opacity: 1 - w,
      art6Opacity: w,
      tapWidth: 15 - 5.2 * w,
      holdWidth: 10 - 3.4 * w,
      keyWidth: 13.2 - 4.2 * w,
      keyFontPx: 16 - 3 * w,
      noteOpacity: 1,
    })
  }

  function outerLaneAllowed(lane, mix) { return lane < 4 || mix > 0.001 }
  function keyOpacity(lane, mix) { return lane < 4 ? '1' : (mix >= 0.9999 ? '1' : String(clamp(mix, 0, 1))) }

  return Object.freeze({
    version: 1, FOUR_LANE_X, SIX_LANE_INNER_X, SIX_LANE_OUTER_X, KEY_BINDINGS, KEY_CODES, KEY_LABELS, FINAL_SIX_SCALE,
    normalizeTransitions, mixAt, laneX, appearance, outerLaneAllowed, keyOpacity,
  })
});
