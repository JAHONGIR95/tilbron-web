import { setupWorker } from 'msw/browser'

import { getDevRole, setDevRole } from './dev-role'
import { handlers } from './handlers'
import {
  applyScenariosFromUrl,
  listScenarios,
  resetScenarios,
  SCENARIO_KEYS,
  SCENARIO_MODES,
  setScenario,
} from './scenarios'

export const worker = setupWorker(...handlers)

declare global {
  interface Window {
    tilbronMocks?: {
      set: typeof setScenario
      reset: () => void
      /** Who is signed in until the session exists: 'guest' | 'student' | 'tutor' | 'admin'. Reload to apply. */
      role: typeof setDevRole
      list: typeof listScenarios
      keys: typeof SCENARIO_KEYS
      modes: typeof SCENARIO_MODES
    }
  }
}

/** Dev only (this file is imported only when import.meta.env.DEV). */
export function installMockControls() {
  if (applyScenariosFromUrl(window.location.search)) {
    console.info('[mocks] scenarios:', listScenarios(), 'role:', getDevRole())
    // Saved now; drop ?mock= so it is not copied into filter/page links.
    const url = new URL(window.location.href)
    url.searchParams.delete('mock')
    window.history.replaceState(window.history.state, '', url)
  }
  window.tilbronMocks = {
    set: setScenario,
    reset: () => {
      resetScenarios()
      setDevRole('guest')
    },
    role: setDevRole,
    list: listScenarios,
    keys: SCENARIO_KEYS,
    modes: SCENARIO_MODES,
  }
}
