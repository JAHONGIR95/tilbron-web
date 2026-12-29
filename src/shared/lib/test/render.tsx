import { configureStore } from '@reduxjs/toolkit'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { Provider } from 'react-redux'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router'

import { baseApi } from '@/shared/api'

/** A fresh store per test, so RTK Query cache never leaks between tests. */
export function createTestStore() {
  return configureStore({
    reducer: { [baseApi.reducerPath]: baseApi.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
  })
}

type Options = {
  /** Start URL, e.g. "/tutors?page=2". */
  route?: string
  /** Route path the element is mounted on, e.g. "/tutors/:tutorId". */
  path?: string
}

/**
 * Renders an element inside Redux + a memory router. Pass `routes` instead of
 * an element to render a full route tree.
 */
export function renderWithProviders(ui: ReactElement | RouteObject[], { route = '/', path = '*' }: Options = {}) {
  const store = createTestStore()
  const routes: RouteObject[] = Array.isArray(ui) ? ui : [{ path, element: ui }]
  const router = createMemoryRouter(routes, { initialEntries: [route] })

  const result = render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  )

  return { ...result, store, router }
}
