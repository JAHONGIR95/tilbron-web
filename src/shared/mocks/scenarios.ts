// Dev-only switch that puts one mocked endpoint into another state, so every
// UI state can be seen in the browser. See README → "Mock API (MSW)".

import { isDevRole, setDevRole } from './dev-role'

export const SCENARIO_KEYS = [
  'subjects',
  'tutors',
  'tutor',
  'slots',
  'bookings',
  'createBooking',
  'confirmBooking',
  'cancelBooking',
  'student',
  'updateStudent',
  'tutorMe',
  'updateTutorMe',
  'pendingTutors',
  'approveTutor',
  'adminBookings',
  'completeBooking',
] as const
export type ScenarioKey = (typeof SCENARIO_KEYS)[number]

export const SCENARIO_MODES = ['default', 'empty', 'error', 'slow', 'notFound', 'conflict', 'unapproved'] as const
export type ScenarioMode = (typeof SCENARIO_MODES)[number]

type Scenarios = Partial<Record<ScenarioKey, ScenarioMode>>

const STORAGE_KEY = 'tilbron:mock-scenarios'

function isKey(value: string): value is ScenarioKey {
  return (SCENARIO_KEYS as readonly string[]).includes(value)
}
function isMode(value: string): value is ScenarioMode {
  return (SCENARIO_MODES as readonly string[]).includes(value)
}

function canUseStorage(): boolean {
  // Tests override handlers with server.use(); stored scenarios never apply there.
  return import.meta.env.MODE !== 'test' && typeof localStorage !== 'undefined'
}

function read(): Scenarios {
  if (!canUseStorage()) return {}
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    if (!parsed || typeof parsed !== 'object') return {}
    return Object.fromEntries(
      Object.entries(parsed).filter(([k, v]) => isKey(k) && typeof v === 'string' && isMode(v)),
    )
  } catch {
    return {}
  }
}

function write(scenarios: Scenarios) {
  if (!canUseStorage()) return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios))
  } catch {
    // Storage blocked (private mode): the switch just does nothing.
  }
}

export function getScenario(key: ScenarioKey): ScenarioMode {
  return read()[key] ?? 'default'
}

export function setScenario(key: ScenarioKey, mode: ScenarioMode) {
  if (!isKey(key) || !isMode(mode)) {
    throw new Error(`Unknown mock scenario ${key}:${mode}. Keys: ${SCENARIO_KEYS.join(', ')}; modes: ${SCENARIO_MODES.join(', ')}`)
  }
  const next = { ...read() }
  if (mode === 'default') delete next[key]
  else next[key] = mode
  write(next)
}

export function resetScenarios() {
  write({})
}

export function listScenarios(): Scenarios {
  return read()
}

/**
 * Applies ?mock=role:student,tutors:error,slots:empty (or ?mock=reset) from a URL.
 * Returns true when something was applied.
 */
export function applyScenariosFromUrl(search: string): boolean {
  const value = new URLSearchParams(search).get('mock')
  if (value === null) return false
  if (value === 'reset') {
    resetScenarios()
    setDevRole('guest')
    return true
  }
  for (const pair of value.split(',')) {
    const [key = '', mode = ''] = pair.split(':').map((part) => part.trim())
    if (key === 'role' && isDevRole(mode)) setDevRole(mode)
    else if (isKey(key) && isMode(mode)) setScenario(key, mode)
    else console.warn(`[mocks] ignored "${pair}"`)
  }
  return true
}
