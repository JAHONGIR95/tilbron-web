import { useTranslation } from 'react-i18next'
import { Calendar, UserCheck } from 'lucide-react'

import { ADMIN_BOOKINGS_PAGE_SIZE, useGetBookingsQuery } from '@/entities/booking'
import { PENDING_TUTORS_PAGE_SIZE, useGetPendingTutorsQuery } from '@/entities/tutor'
import { ROUTES } from '@/shared/config'
import { CountBadge } from '@/shared/ui/count-badge'

import { UserHeader } from './UserHeader'

/** The admin has no profile endpoint, so a badge next to the brand stands in for the name. */
export function AdminHeader() {
  const { t } = useTranslation()
  const { data: tutors } = useGetPendingTutorsQuery({ page: 1, limit: PENDING_TUTORS_PAGE_SIZE })
  const { data: lessons } = useGetBookingsQuery({ status: 'confirmed', page: 1, limit: ADMIN_BOOKINGS_PAGE_SIZE })
  const applicationsTotal = tutors?.total ?? 0
  const lessonsTotal = lessons?.total ?? 0

  return (
    <UserHeader
      brandTo={ROUTES.adminTutors}
      brandBadge={t('header.adminBadge')}
      navItems={[
        {
          to: ROUTES.adminTutors,
          label: t('header.applications'),
          Icon: UserCheck,
          badge: applicationsTotal > 0 && (
            <CountBadge
              count={applicationsTotal}
              label={t('header.applicationsCount', { total: applicationsTotal })}
            />
          ),
        },
        {
          to: ROUTES.adminBookings,
          label: t('header.lessons'),
          Icon: Calendar,
          badge: lessonsTotal > 0 && (
            <CountBadge count={lessonsTotal} label={t('header.lessonsCount', { total: lessonsTotal })} />
          ),
        },
      ]}
    />
  )
}
