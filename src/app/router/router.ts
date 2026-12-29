import { createBrowserRouter } from 'react-router'

import { routes } from './routes'

/**
 * Created on first render, not at import time: in dev the mock controls take
 * ?mock= out of the URL before the router reads it.
 */
export function createAppRouter() {
  return createBrowserRouter(routes)
}
