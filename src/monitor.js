/**
 * star-pet activity monitor (Host half).
 *
 * Turns DSH's own post-commit events into a tiny, privacy-safe status snapshot
 * for the floating pet. Only tool categories and lifecycle counters leave this
 * module: no prompts, arguments, file paths, tool output or session titles are
 * ever exposed.
 */

/** Tools that do not map to one of the four core categories are shown as "working". */
const READ_RE = /^(?:read|view|list|get|show|cat|stat|head|tail|grep|glob|find|ls|load|inspect|skill|todo_read|job_output|job_list|job_poll)\b|(?:^|_)(?:read|view|list|grep|glob|stat|search_files|search_code|job_output|job_list)(?:_|$)/i
const DELEGATE_RE = /subagent|workflow|team_task|team_agent|spawn_agent|send_message/i
const SEARCH_RE = /web_search|web_fetch|search_meme|meme_wiki|browser|fetch_url|(?:^|_)web(?:_|$)|(?:^|_)search(?:_|$)/i
const WRITE_RE = /write|edit|patch|replace|create|save|present|update_goal|create_goal|delete|mkdir|rename|todo|feedback/i
const COMMAND_RE = /pwsh|bash|shell|exec|terminal|command|job_kill|kill|run_code|(?:^|_)run(?:_|$)|(?:^|_)cmd(?:_|$)|computer|cua/i

/**
 * Classify a DSH tool name into one of the pet's small activity set.
 * Order matters: delegate/search checks come before generic read/write checks.
 * @param {string} name raw tool name from a session tool/call event
 * @returns {'read'|'write'|'command'|'search'|'delegate'|'other'}
 */
export function classifyTool(name) {
  const n = String(name ?? '').trim()
  if (!n) return 'other'
  // `subagent_fork`, `workflow`, etc. are delegation even though they also read or write.
  if (DELEGATE_RE.test(n)) return 'delegate'
  if (/web_search|web_fetch|search_meme|meme_wiki|browser|fetch_url/i.test(n)) return 'search'
  if (READ_RE.test(n)) return 'read'
  if (SEARCH_RE.test(n)) return 'search'
  if (WRITE_RE.test(n)) return 'write'
  if (COMMAND_RE.test(n)) return 'command'
  return 'other'
}

const MAX_EVENTS = 48
const MAX_ACTIVE_TOOL_AGE = 15 * 60 * 1000

/**
 * Create a monitor that can be fed DSH Host event payloads.
 * @param {{ now?: () => number }} [options]
 */
export function createMonitor(options = {}) {
  const now = options.now ?? Date.now
  const startedAt = now()
  let cursor = 0
  let lastActivityAt = startedAt
  let toolCalls = 0
  let toolErrors = 0
  let completedTurns = 0
  let failedTurns = 0
  let subagentsStarted = 0
  let lastErrorAt = -Infinity
  const events = []
  /** @type {Map<string, {name: string, category: string, startedAt: number, sessionId: unknown}>} */
  const activeTools = new Map()
  /** @type {Map<string, {token: number, startedAt: number}>} */
  const subagents = new Map()
  const subagentIds = new Set()
  const runningSessions = new Set()
  // A turn can outlive any single tool call. Remember which main sessions are
  // mid-turn so the pet stays "thinking" between tools instead of repeatedly
  // announcing a new task on every step. This also recovers the state when the
  // plugin was installed halfway through an already-running turn.
  const activeTurns = new Set()

  function push(type, data = {}) {
    const event = { id: ++cursor, type, at: now(), ...data }
    events.push(event)
    if (events.length > MAX_EVENTS) events.shift()
    return event
  }

  function busyNow() {
    return runningSessions.size > 0 || activeTurns.size > 0 || activeTools.size > 0 || subagents.size > 0
  }

  function recordError(ts) {
    // agent/error and turn/end(error) often describe the same failure. Keep
    // one announcement, but never swallow a real failure that follows an
    // unrelated completed/aborted turn.
    if (ts - lastErrorAt < 1500) return
    lastErrorAt = ts
    failedTurns += 1
    push('turn-error', {})
  }

  function pruneStale(ts = now()) {
    for (const [callId, tool] of activeTools) {
      if (ts - tool.startedAt > MAX_ACTIVE_TOOL_AGE) activeTools.delete(callId)
    }
  }

  function onSessionEvent(session, event) {
    const sessionId = session?.id
    // Child agents are represented by their little clones; do not let their
    // internal turns masquerade as the main agent finishing a task.
    if (sessionId !== undefined && subagentIds.has(sessionId)) return
    const type = event?.type
    const data = event?.data
    if (!type) return

    if (type === 'tool/call') {
      if (!data || typeof data !== 'object') return
      const name = String(data.name ?? '')
      const callId = String(data.callId ?? '')
      const ts = now()
      if (sessionId !== undefined) activeTurns.add(sessionId)
      lastActivityAt = ts
      toolCalls += 1
      if (!callId) return
      const category = classifyTool(name)
      activeTools.set(callId, { name, category, startedAt: ts, sessionId })
      push('tool-start', { category })
      return
    }

    if (type === 'tool/result') {
      if (!data || typeof data !== 'object') return
      const callId = String(data.message?.toolCallId ?? '')
      const tool = activeTools.get(callId)
      if (tool) activeTools.delete(callId)
      lastActivityAt = now()
      // DSH 0.4 can mark a failed tool result on either the message or the
      // event envelope. Treat both as failures while keeping older payloads.
      const ok = data.message?.isError !== true && !data.error
      if (tool && ok) push('tool-end', { category: tool.category, ok: true })
      if (!ok) {
        toolErrors += 1
        push('tool-error', { category: tool?.category ?? 'other' })
      }
      return
    }

    if (type === 'turn/start' || type === 'user/message' || type === 'assistant/message' || type === 'step/start' || type === 'step/end') {
      if (sessionId !== undefined) activeTurns.add(sessionId)
      lastActivityAt = now()
      return
    }

    if (type === 'turn/end') {
      const ts = now()
      lastActivityAt = ts
      if (sessionId !== undefined) activeTurns.delete(sessionId)
      for (const [callId, tool] of activeTools) if (tool.sessionId === sessionId) activeTools.delete(callId)
      const kind = data?.reason?.kind
      if (kind === 'completed') {
        completedTurns += 1
        push('turn-complete', { turn: typeof data?.turn === 'number' ? data.turn : null })
      } else if (kind === 'error') {
        recordError(ts)
      } else if (kind === 'aborted') {
        push('turn-aborted', {})
      }
    }
  }

  function onRunningChange(sessionId, running) {
    if (sessionId === undefined || sessionId === null) return
    if (subagentIds.has(sessionId)) return
    const wasBusy = busyNow()
    const ts = now()
    if (running) {
      runningSessions.add(sessionId)
      lastActivityAt = ts
    } else {
      runningSessions.delete(sessionId)
    }
    if (!wasBusy && busyNow()) push('task-start', {})
  }

  function onSubagentStart(info) {
    if (!info) return
    const runId = String(info.runId ?? info.id ?? '')
    if (!runId || subagents.has(runId)) return
    if (info.id !== undefined) {
      // A subagent may already have been visible through startup seeding. If so,
      // promote that seeded clone to its real run id instead of duplicating it.
      for (const [key, value] of subagents) {
        if (value.childId === info.id) {
          subagents.delete(key)
          subagents.set(runId, { token: value.token, startedAt: value.startedAt, childId: info.id })
          subagentIds.add(info.id)
          return
        }
      }
    }
    const token = ++subagentsStarted
    const ts = now()
    subagents.set(runId, { token, startedAt: ts, childId: info.id })
    if (info.id !== undefined) subagentIds.add(info.id)
    lastActivityAt = ts
    push('subagent-start', { token })
  }

  function onSubagentEnd(info) {
    if (!info) return
    const runId = String(info.runId ?? info.id ?? '')
    let key = runId
    let existing = subagents.get(runId)
    if (!existing && info.id !== undefined) {
      for (const [candidateKey, value] of subagents) {
        if (value.childId === info.id) { key = candidateKey; existing = value; break }
      }
    }
    if (info.id !== undefined) subagentIds.delete(info.id)
    if (!existing) return
    subagents.delete(key)
    lastActivityAt = now()
    push('subagent-end', { token: existing.token })
  }

  /**
   * Seed state from live Host agents when the plugin is enabled or hot-reloaded
   * in the middle of a turn. This never emits synthetic completion/task events.
   * @param {Array<{id: unknown, running?: boolean, turnOpen?: boolean, isSubagent?: boolean}>} rows
   */
  function seedFromAgents(rows) {
    if (!Array.isArray(rows)) return
    const ts = now()
    for (const row of rows) {
      if (!row || row.id === undefined || row.id === null) continue
      if (row.isSubagent) {
        if (!row.running && !row.turnOpen) continue
        subagentIds.add(row.id)
        const already = [...subagents.values()].some((value) => value.childId === row.id)
        if (!already) {
          const token = ++subagentsStarted
          subagents.set(`seed:${String(row.id)}`, { token, startedAt: ts, childId: row.id })
        }
        continue
      }
      if (row.running) runningSessions.add(row.id)
      if (row.turnOpen) activeTurns.add(row.id)
      if (row.running || row.turnOpen) lastActivityAt = ts
    }
  }

  function onAgentError() {
    // Some failures (infrastructure or setup) never reach turn/end. Avoid
    // double-announcing an error that the turn closer just reported.
    const ts = now()
    activeTools.clear()
    activeTurns.clear()
    recordError(ts)
  }

  function getState(since) {
    const ts = now()
    pruneStale(ts)
    const tools = [...activeTools.values()].sort((a, b) => b.startedAt - a.startedAt)
    const subs = [...subagents.values()].sort((a, b) => a.startedAt - b.startedAt)
    const running = runningSessions.size > 0
    const busy = running || activeTurns.size > 0 || tools.length > 0 || subs.length > 0
    let mode = 'idle'
    if (tools.length > 0) mode = tools[0].category
    else if (subs.length > 0) mode = 'delegate'
    else if (busy) mode = 'thinking'
    const rawSince = typeof since === 'number' ? since : (typeof since === 'string' && since.trim() !== '' ? Number(since) : null)
    const sinceNumber = rawSince !== null && Number.isFinite(rawSince) ? rawSince : null
    return {
      cursor,
      serverTime: ts,
      startedAt,
      busy,
      running,
      activeSessions: runningSessions.size,
      mode,
      activeTool: tools.length > 0 ? { category: tools[0].category, startedAt: tools[0].startedAt } : null,
      activeToolCount: tools.length,
      subagents: subs.map((sub) => ({ token: sub.token, startedAt: sub.startedAt })),
      stats: { toolCalls, toolErrors, completedTurns, failedTurns, subagentsStarted },
      lastActivityAt,
      events: sinceNumber === null ? [] : events.filter((event) => event.id > sinceNumber),
    }
  }

  return {
    onSessionEvent,
    onRunningChange,
    onSubagentStart,
    onSubagentEnd,
    onAgentError,
    seedFromAgents,
    getState,
    classifyTool,
  }
}
