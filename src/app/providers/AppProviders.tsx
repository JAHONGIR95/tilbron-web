import { useState } from 'react'
import { Provider as ReduxProvider } from 'react-redux'
import { RouterProvider } from 'react-router/dom'

import '@/shared/i18n'
import { Toaster } from '@/shared/ui/sonner'

import { createAppRouter } from '../router'
import { store } from '../store'

export function AppProviders() {
  const [router] = useState(createAppRouter)

  return (
    <ReduxProvider store={store}>
      <RouterProvider router={router} />
      <Toaster position="top-center" />
    </ReduxProvider>
  )
}
