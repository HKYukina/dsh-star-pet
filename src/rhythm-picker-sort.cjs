/* Star Pet picker ordering: pure, song-agnostic sorting for the dedicated
 * rhythm window (browser + Node). The controller builds one record per song
 * using the shared selected difficulty, then this module returns a new array.
 *
 * Browser: rhythm-window-host.js inlines this file before rhythm-window.js
 * and exposes the immutable API as globalThis.StarPetPickerSort.
 */
(function attachPickerSortCore(root, factory) {
  const api = factory()
  if (typeof module === 'object' && module.exports) module.exports = api
  if (root) Object.defineProperty(root, 'StarPetPickerSort', { value: api, enumerable: true, writable: false, configurable: false })
})(typeof globalThis !== 'undefined' ? globalThis : this, function makePickerSortCore() {
  'use strict'

  const MODES = Object.freeze(['level', 'name', 'best'])
  const DIRECTIONS = Object.freeze(['asc', 'desc'])
  let titleCollator = null
  try {
    // Explicit pinyin collation handles Chinese titles by their initial sound
    // while remaining ordinary case-insensitive alphabetical order for Latin.
    titleCollator = new Intl.Collator('zh-CN-u-co-pinyin', { numeric: true, sensitivity: 'base' })
  } catch (error) {
    titleCollator = new Intl.Collator('zh-CN', { numeric: true, sensitivity: 'base' })
  }

  function normalizeMode(value) {
    return MODES.includes(value) ? value : 'level'
  }

  function normalizeDirection(value) {
    return value === 'desc' ? 'desc' : 'asc'
  }

  function titleOf(record) {
    if (record && typeof record === 'object') return String(record.title || record.name || '未命名')
    return String(record === null || record === undefined ? '未命名' : record)
  }

  // Table constants can be numbers, decimal strings, or values such as "10+".
  // Treat a trailing plus as the half step above its base so 10 < 10+ < 11.
  function parseLevel(value) {
    if (typeof value === 'number') return Number.isFinite(value) ? value : null
    if (typeof value !== 'string') return null
    const match = /^\s*(?:Lv\.?\s*)?(\d+(?:\.\d+)?)(\+)?\s*$/i.exec(value)
    if (!match) return null
    const base = Number(match[1])
    if (!Number.isFinite(base)) return null
    return base + (match[2] ? 0.5 : 0)
  }

  function parseBestScore(value) {
    if (value === null || value === undefined || value === '' || typeof value === 'boolean') return null
    const score = Number(value)
    return Number.isFinite(score) ? score : null
  }

  function compareTitles(a, b) {
    const first = titleOf(a)
    const second = titleOf(b)
    return titleCollator.compare(first, second) || (first < second ? -1 : first > second ? 1 : 0)
  }

  function sortRecords(records, options = {}) {
    if (!Array.isArray(records)) return []
    const mode = normalizeMode(options.mode)
    const descending = normalizeDirection(options.direction) === 'desc'
    const direction = descending ? -1 : 1
    const rows = records.map((record, index) => ({
      record,
      index,
      title: titleOf(record),
      level: record && typeof record === 'object' ? parseLevel(record.level) : null,
      bestScore: record && typeof record === 'object' ? parseBestScore(record.bestScore) : null,
    }))
    rows.sort((a, b) => {
      if (mode === 'name') {
        const byName = compareTitles(a.title, b.title) * direction
        return byName || a.index - b.index
      }
      const first = mode === 'level' ? a.level : a.bestScore
      const second = mode === 'level' ? b.level : b.bestScore
      const firstMissing = first === null
      const secondMissing = second === null
      // Missing records always go last (in both directions) and are ordered by
      // initial/name ascending, exactly like unscored songs under best-score.
      if (firstMissing || secondMissing) {
        if (firstMissing && secondMissing) return compareTitles(a.title, b.title) || a.index - b.index
        return firstMissing ? 1 : -1
      }
      if (first !== second) return (first - second) * direction
      return compareTitles(a.title, b.title) || a.index - b.index
    })
    return rows.map((row) => row.record)
  }

  return Object.freeze({ MODES, DIRECTIONS, normalizeMode, normalizeDirection, parseLevel, parseBestScore, compareTitles, sortRecords })
})
