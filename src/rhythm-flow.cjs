/* Star Pet rhythm flow-speed core (browser + Node).
 *
 * The settings slider is the GAME speed g (1.0–6.5, persisted). A chart owns
 * its own dimensionless flow coefficient n(t), 0 < n < 16 (default 1), either
 * one constant or a piecewise-constant schedule keyed by song time.
 *
 *     instantaneous chart flow speed = g × n(t)
 *
 * Notes must still arrive exactly at their authored times. We therefore use
 * the cumulative integral F(t) = ∫₀ᵗ n(τ)dτ. For a future note at time T:
 *
 *     fraction travelled from the judgement line
 *         = g/2 × (F(T) − F(now)) = (g × ∫nowᵀ n(τ)dτ) / 2
 *
 * At n=1 this is exactly (T−now)/(2/g), i.e. today's 2/g second fall time.
 * It is continuous across speed-change nodes (no teleport), and the instant
 * velocity changes to g×n(T) as the audio clock reaches a node.
 */
(function attachFlowSpeedCore(root, factory) {
  const api = factory()
  if (typeof module === 'object' && module.exports) module.exports = api
  if (root) Object.defineProperty(root, 'StarPetFlowSpeed', { value: api, enumerable: true, writable: false, configurable: false })
})(typeof globalThis !== 'undefined' ? globalThis : this, function makeFlowSpeedCore() {
  'use strict'

  const DEFAULT_COEFFICIENT = 1
  const MAX_COEFFICIENT = 16 // exclusive upper bound
  const MIN_COEFFICIENT = 0 // exclusive lower bound

  function isValidCoefficient(value) {
    return typeof value === 'number' && Number.isFinite(value) && value > MIN_COEFFICIENT && value < MAX_COEFFICIENT
  }

  function safeCoefficient(value) {
    return isValidCoefficient(value) ? value : DEFAULT_COEFFICIENT
  }

  /**
   * Build an immutable-ish (frozen API + nodes) cumulative flow profile.
   * Engine callers pass validated chart data; invalid/legacy values fall back
   * to n=1 so old charts and malformed local documents still play safely.
   * Nodes are step changes: a node at time t sets n from t inclusive until
   * the next node. Before the first node the chart-level coefficient applies.
   */
  function createFlowProfile(options = {}) {
    const base = safeCoefficient(options.coefficient === undefined ? DEFAULT_COEFFICIENT : Number(options.coefficient))
    const sourceNodes = Array.isArray(options.nodes) ? options.nodes : []
    const prepared = []
    for (let i = 0; i < sourceNodes.length; i += 1) {
      const raw = sourceNodes[i]
      if (!raw || typeof raw !== 'object') continue
      const time = Number(raw.time)
      const coefficient = Number(raw.coefficient)
      if (!Number.isFinite(time) || time < 0 || !isValidCoefficient(coefficient)) continue
      prepared.push({ time, coefficient, index: i })
    }
    prepared.sort((a, b) => a.time - b.time || a.index - b.index)
    const nodes = []
    let coefficient = base
    let previousTime = 0
    let area = 0
    for (const change of prepared) {
      area += coefficient * (change.time - previousTime)
      coefficient = change.coefficient
      // areaAtTime is F(change.time), accumulated with the coefficient that
      // applied just before this node. From here on `coefficient` is new.
      nodes.push(Object.freeze({ time: change.time, coefficient, areaAtTime: area }))
      previousTime = change.time
    }
    Object.freeze(nodes)

    function nodeIndexAt(time) {
      let low = 0
      let high = nodes.length - 1
      let found = -1
      while (low <= high) {
        const middle = (low + high) >> 1
        if (nodes[middle].time <= time) { found = middle; low = middle + 1 } else high = middle - 1
      }
      return found
    }

    function coefficientAt(time) {
      const at = Number(time)
      if (!Number.isFinite(at)) return base
      const index = nodeIndexAt(at)
      return index < 0 ? base : nodes[index].coefficient
    }

    function integralAt(time) {
      const at = Number(time)
      if (!Number.isFinite(at) || at === 0) return 0
      if (at < 0) return base * at
      const index = nodeIndexAt(at)
      if (index < 0) return base * at
      const node = nodes[index]
      return node.areaAtTime + node.coefficient * (at - node.time)
    }

    function effectiveSpeedAt(time, gameSpeed) {
      return Number(gameSpeed) * coefficientAt(time)
    }

    function travelFractionAt(currentTime, targetTime, gameSpeed) {
      return Number(gameSpeed) * 0.5 * (integralAt(targetTime) - integralAt(currentTime))
    }

    return Object.freeze({ baseCoefficient: base, nodes, coefficientAt, integralAt, effectiveSpeedAt, travelFractionAt })
  }

  return Object.freeze({
    DEFAULT_COEFFICIENT, MIN_COEFFICIENT, MAX_COEFFICIENT,
    isValidCoefficient, safeCoefficient, createFlowProfile,
  })
})
