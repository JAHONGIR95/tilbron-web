import { Provider as ReduxProvider } from 'react-redux'
import { RouterProvider } from 'react-router/dom'

import '@/shared/i18n'
import { Toaster } from '@/shared/ui/sonner'

import { router } from '../router'
import { store } from '../store'

export function AppProviders() {
  return (
    <ReduxProvider store={store}>
      <RouterProvider router={router} />
      <Toaster position="top-center" />
    </ReduxProvider>
  )
}
