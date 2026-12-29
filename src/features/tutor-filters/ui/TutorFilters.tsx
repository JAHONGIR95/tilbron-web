import { useId } from 'react'
import { useTranslation } from 'react-i18next'

import type { Subject } from '@/entities/subject'
import { cn, formatMoney, somToTiyin } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import { Label } from '@/shared/ui/label'
import { Skeleton } from '@/shared/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

import { hasActiveFilters, PRICE_PRESETS_SOM, type TutorFilters as Filters } from '../model/filters'

const ALL = 'all'

type TutorFiltersProps = {
  value: Filters
  subjects: Subject[]
  onChange: (patch: Partial<Filters>) => void
  onClear: () => void
  /** Subjects are still loading: the subject select is disabled. */
  subjectsLoading?: boolean
  className?: string
}

export function TutorFilters({
  value,
  subjects,
  onChange,
  onClear,
  subjectsLoading = false,
  className,
}: TutorFiltersProps) {
  const { t } = useTranslation()
  const subjectId = useId()
  const priceId = useId()

  // A price from a shared link that is not a preset still shows as an option.
  const priceOptions =
    value.maxPriceSom !== undefined && !PRICE_PRESETS_SOM.some((p) => p === value.maxPriceSom)
      ? [...PRICE_PRESETS_SOM, value.maxPriceSom].sort((a, b) => a - b)
      : [...PRICE_PRESETS_SOM]

  const priceLabel = (som: number) => t('filters.upTo', { price: formatMoney(somToTiyin(som)) })

  return (
    <form
      role="search"
      aria-label={t('filters.label')}
      onSubmit={(event) => event.preventDefault()}
      className={cn('flex flex-col gap-4 md:flex-row md:items-end', className)}
    >
      <div className="flex w-full flex-col gap-2 md:w-[260px]">
        <Label htmlFor={subjectId}>{t('filters.subject')}</Label>
        <Select
          value={value.subjectId === undefined ? ALL : String(value.subjectId)}
          onValueChange={(next) => onChange({ subjectId: next === ALL ? undefined : Number(next) })}
          disabled={subjectsLoading}
        >
          <SelectTrigger id={subjectId}>
            {/* Until subjects arrive the selected id has no item to show. */}
            <SelectValue>
              {subjectsLoading ? <Skeleton aria-hidden className="h-4 w-28 rounded-sm" /> : undefined}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t('filters.allSubjects')}</SelectItem>
            {subjects.map((subject) => (
              <SelectItem key={subject.id} value={String(subject.id)}>
                {subject.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex w-full flex-col gap-2 md:w-[260px]">
        <Label htmlFor={priceId}>{t('filters.maxPrice')}</Label>
        <Select
          value={value.maxPriceSom === undefined ? ALL : String(value.maxPriceSom)}
          onValueChange={(next) => onChange({ maxPriceSom: next === ALL ? undefined : Number(next) })}
        >
          <SelectTrigger id={priceId} className="tabular-nums">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t('filters.anyPrice')}</SelectItem>
            {priceOptions.map((som) => (
              <SelectItem key={som} value={String(som)} className="tabular-nums">
                {priceLabel(som)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {hasActiveFilters(value) && (
        <Button type="button" variant="ghost" className="self-start md:self-end" onClick={onClear}>
          {t('filters.clear')}
        </Button>
      )}
    </form>
  )
}
