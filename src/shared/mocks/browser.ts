import { setupWorker } from 'msw/browser'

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
      reset: typeof resetScenarios
      list: typeof listScenarios
      keys: typeof SCENARIO_KEYS
      modes: typeof SCENARIO_MODES
    }
  }
}

/** Dev only (this file is imported only when import.meta.env.DEV). */
export function installMockControls() {
  if (applyScenariosFromUrl(window.location.search)) {
    console.info('[mocks] scenarios:', listScenarios())
    // Saved now; drop ?mock= so it is not copied into filter/page links.
    const url = new URL(window.location.href)
    url.searchParams.delete('mock')
    window.history.replaceState(window.history.state, '', url)
  }
  window.tilbronMocks = {
    set: setScenario,
    reset: resetScenarios,
    list: listScenarios,
    keys: SCENARIO_KEYS,
    modes: SCENARIO_MODES,
  }
}
