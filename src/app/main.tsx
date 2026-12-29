import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import './styles/index.css'
import { AppProviders } from './providers'

async function enableMocking() {
  // Dynamic import keeps MSW out of the production bundle.
  if (!import.meta.env.DEV) return

  const { worker, installMockControls } = await import('@/shared/mocks/browser')
  installMockControls()
  await worker.start({ onUnhandledFrame: 'bypass' })
}

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element #root not found')

void enableMocking().then(() => {
  createRoot(rootElement).render(
    <StrictMode>
      <AppProviders />
    </StrictMode>,
  )
})
