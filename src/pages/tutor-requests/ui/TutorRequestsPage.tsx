import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'

import { REQUESTS_PAGE_SIZE, useGetMyBookingsQuery } from '@/entities/booking'
import { useGetSubjectsQuery } from '@/entities/subject'
import { parsePositiveInt, useMediaQuery } from '@/shared/lib'
import { CountBadge } from '@/shared/ui/count-badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs'

import { parseTab, REQUEST_TABS, type RequestTab } from '../model/tabs'
import { RequestsPanel } from './RequestsPanel'

export function TutorRequestsPage() {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const headingRef = useRef<HTMLHeadingElement>(null)
  // Only one of the two views is in the DOM: the table needs the full 1280 px layout.
  const asTable = useMediaQuery('(min-width: 80rem)')

  const activeTab = parseTab(searchParams.get('tab'))
  const page = parsePositiveInt(searchParams.get('page')) ?? 1
  const pageOf = (tab: RequestTab) => (tab === activeTab ? page : 1)

  // Both tabs are read at once: each shows its count. The header keeps the pending
  // list cached for the whole visit, so opening the page has to ask for new requests.
  const options = { refetchOnMountOrArgChange: true }
  const queries = {
    pending: useGetMyBookingsQuery({ status: 'pending', page: pageOf('pending'), limit: REQUESTS_PAGE_SIZE }, options),
    confirmed: useGetMyBookingsQuery({ status: 'confirmed', page: pageOf('confirmed'), limit: REQUESTS_PAGE_SIZE }, options),
  }
  const subjects = useGetSubjectsQuery()

  // ?page= belongs to the old tab, so it goes.
  const showTab = (tab: string) => setSearchParams({ tab: parseTab(tab) }, { preventScrollReset: true })
  // Without scrolling: the tutor may be answering a request far down the list.
  const focusHeading = () => headingRef.current?.focus({ preventScroll: true })

  return (
    <div className="flex flex-col gap-8 pt-2 md:pt-4">
      <div className="flex flex-col gap-2">
        <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-bold tracking-tight outline-none">
          {t('pages.tutorRequests.title')}
        </h1>
        <p className="text-muted-foreground">{t('pages.tutorRequests.lead')}</p>
      </div>
      <Tabs value={activeTab} onValueChange={showTab} className="gap-4">
        <TabsList
          aria-label={t('pages.tutorRequests.tabsLabel')}
          className="w-full group-data-[orientation=horizontal]/tabs:h-11 md:w-fit"
        >
          {REQUEST_TABS.map((tab) => {
            const total = queries[tab].data?.total ?? 0
            return (
              <TabsTrigger key={tab} value={tab} className="h-9 gap-2">
                {t(`booking.status.${tab}`)}
                {total > 0 && <CountBadge count={total} label={t('pages.tutorRequests.count', { total })} />}
              </TabsTrigger>
            )
          })}
        </TabsList>
        {REQUEST_TABS.map((tab) => {
          const { currentData, isError, isFetching, refetch } = queries[tab]
          return (
            <TabsContent key={tab} value={tab}>
              <RequestsPanel
                tab={tab}
                data={currentData}
                isError={isError && !isFetching}
                onRetry={() => void refetch()}
                page={page}
                asTable={asTable}
                subjectName={(id) => subjects.data?.find((subject) => subject.id === id)?.name}
                onFocusLost={focusHeading}
                onShowOther={() => {
                  showTab(tab === 'pending' ? 'confirmed' : 'pending')
                  // The button that had the focus is gone.
                  focusHeading()
                }}
              />
            </TabsContent>
          )
        })}
      </Tabs>
    </div>
  )
}
