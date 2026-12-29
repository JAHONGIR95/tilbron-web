import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { generatePath, Link } from 'react-router'
import { CalendarDays } from 'lucide-react'

import { useGetTutorSlotsQuery } from '@/entities/tutor'
import { SlotPicker } from '@/features/slot-picker'
import { ROUTES } from '@/shared/config'
import { formatDateTime } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shared/ui/empty'
import { Separator } from '@/shared/ui/separator'
import { Skeleton } from '@/shared/ui/skeleton'
import { ErrorState } from '@/shared/ui/state-views'

type SlotsPanelProps = {
  tutorId: number
  tutorName: string
}

export function SlotsPanel({ tutorId, tutorName }: SlotsPanelProps) {
  const { t } = useTranslation()
  const titleId = useId()
  const reasonId = useId()
  const { data: slots, isLoading, isError, refetch } = useGetTutorSlotsQuery(tutorId)
  const [selected, setSelected] = useState<string | null>(null)

  const title = (
    <h2 id={titleId} className="text-xl font-semibold">
      {t('slots.title')}
    </h2>
  )

  let body
  if (isLoading) {
    body = (
      <div aria-busy="true" aria-label={t('slots.loading')} className="flex flex-col gap-5">
        {[0, 1, 2].map((day) => (
          <div key={day} aria-hidden className="flex flex-col gap-2.5">
            <Skeleton className="h-4.5 w-44 rounded-sm" />
            <div className="flex gap-2">
              <Skeleton className="h-10 w-19" />
              <Skeleton className="h-10 w-19" />
              <Skeleton className="h-10 w-19" />
            </div>
          </div>
        ))}
        <Skeleton aria-hidden className="h-11" />
      </div>
    )
  } else if (isError) {
    body = <ErrorState headingLevel={3} title={t('slots.error')} onRetry={() => void refetch()} />
  } else if (!slots?.length) {
    body = (
      <Empty className="py-8">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CalendarDays />
          </EmptyMedia>
          <EmptyTitle asChild>
            <h3>{t('slots.emptyTitle')}</h3>
          </EmptyTitle>
          <EmptyDescription>{t('slots.emptyDescription', { name: tutorName })}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild variant="outline">
            <Link to={ROUTES.tutorsCatalog}>{t('slots.otherTutors')}</Link>
          </Button>
        </EmptyContent>
      </Empty>
    )
  } else {
    const bookingPath = generatePath(ROUTES.booking, { tutorId: String(tutorId) })
    body = (
      <>
        <p className="-mt-4 text-sm text-muted-foreground">{t('slots.hint')}</p>
        <SlotPicker slots={slots} value={selected} onChange={setSelected} />
        <Separator />
        <div className="flex flex-col gap-0.5">
          <span className="text-sm text-muted-foreground">{t('slots.selected')}</span>
          <span aria-live="polite" className="font-semibold tabular-nums">
            {selected ? formatDateTime(selected) : t('slots.notSelected')}
          </span>
        </div>
        <div className="flex flex-col gap-3">
          {selected ? (
            <Button asChild size="lg" className="w-full">
              <Link to={{ pathname: bookingPath, search: `?${new URLSearchParams({ startsAt: selected })}` }}>
                {t('slots.book')}
              </Link>
            </Button>
          ) : (
            <Button type="button" size="lg" className="w-full" disabled aria-describedby={reasonId}>
              {t('slots.book')}
            </Button>
          )}
          <p id={reasonId} className="text-center text-sm text-muted-foreground">
            {selected ? t('slots.loginNote') : t('slots.selectFirst')}
          </p>
        </div>
      </>
    )
  }

  return (
    <aside aria-labelledby={titleId} className="w-full shrink-0 lg:w-[420px]">
      <Card className="gap-5 p-6 sm:gap-5 sm:p-6">
        {title}
        {body}
      </Card>
    </aside>
  )
}
