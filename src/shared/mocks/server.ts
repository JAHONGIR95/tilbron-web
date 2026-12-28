import { setupServer } from 'msw/node'

import { handlers } from './handlers'

// Used by the Vitest setup. Tests add their own handlers with server.use(...).
export const server = setupServer(...handlers)
