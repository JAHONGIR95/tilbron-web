import { useTranslation } from 'react-i18next'
import { Outlet, ScrollRestoration } from 'react-router'

import { getDevRole } from '@/shared/mocks/dev-role'
import { PageContainer } from '@/shared/ui/page-container'

import { Footer, Header } from '../layout'

export function RootLayout() {
  const { t } = useTranslation()
  // TODO(F4): replace with the session. Production always shows the guest header.
  const role = import.meta.env.DEV ? getDevRole() : 'guest'

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-card px-4 py-2 text-sm font-medium shadow-md focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:ring-2 focus:ring-ring"
      >
        {t('common.skipToContent')}
      </a>
      <Header variant={role} />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}

/** Pages with the standard width and gutters (everything except the full-bleed Home). */
export function ContainerLayout() {
  return (
    <PageContainer className="pt-4 pb-16 md:pt-6">
      <Outlet />
    </PageContainer>
  )
}
