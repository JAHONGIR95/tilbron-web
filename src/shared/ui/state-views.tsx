import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { RefreshCw, TriangleAlert } from 'lucide-react'

import { ROUTES } from '@/shared/config'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shared/ui/empty'

type ErrorStateProps = {
  title: string
  description?: string
  onRetry: () => void
  /** Extra actions next to the retry button (for example a back link). */
  actions?: ReactNode
  /** Heading level of the title; h2 by default. */
  headingLevel?: 1 | 2 | 3
  className?: string
}

/** Error block with a retry button (role="alert"), styled as the design's empty-error state. */
export function ErrorState({
  title,
  description,
  onRetry,
  actions,
  headingLevel = 2,
  className,
}: ErrorStateProps) {
  const { t } = useTranslation()
  const Heading = `h${headingLevel}` as const

  return (
    <Empty role="alert" className={className}>
      <EmptyHeader>
        <EmptyMedia variant="error">
          <TriangleAlert />
        </EmptyMedia>
        <EmptyTitle asChild>
          <Heading>{title}</Heading>
        </EmptyTitle>
        <EmptyDescription>{description ?? t('states.errorDescription')}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button type="button" variant="outline" onClick={onRetry}>
          <RefreshCw aria-hidden />
          {t('common.retry')}
        </Button>
        {actions}
      </EmptyContent>
    </Empty>
  )
}

type NotFoundViewProps = {
  title?: string
  description?: string
  className?: string
}

/** The 404 block: decorative "404", h1, text and two ways out. */
export function NotFoundView({ title, description, className }: NotFoundViewProps) {
  const { t } = useTranslation()

  return (
    <div
      className={cn(
        'mx-auto flex max-w-[520px] flex-col items-center gap-4 py-12 text-center md:py-16',
        className,
      )}
    >
      <div aria-hidden className="relative mb-2 h-28 w-[200px]">
        <div className="absolute top-1 left-12 size-26 rounded-full bg-accent" />
        <div className="absolute top-0 right-1 size-8 rounded-full bg-brand-apricot" />
        <div className="absolute inset-0 grid place-items-center text-[56px] leading-16 font-bold tracking-tight tabular-nums">
          {t('states.notFound.code')}
        </div>
      </div>
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
        {title ?? t('states.notFound.title')}
      </h1>
      <p className="text-muted-foreground">{description ?? t('states.notFound.description')}</p>
      <div className="mt-2 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <Button asChild size="lg">
          <Link to={ROUTES.home}>{t('states.notFound.home')}</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link to={ROUTES.tutorsCatalog}>{t('states.notFound.tutors')}</Link>
        </Button>
      </div>
    </div>
  )
}
