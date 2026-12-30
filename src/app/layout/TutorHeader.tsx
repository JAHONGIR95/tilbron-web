import { useTranslation } from 'react-i18next'
import { Inbox, User } from 'lucide-react'

import { REQUESTS_PAGE_SIZE, useGetMyBookingsQuery } from '@/entities/booking'
import { useGetMyTutorProfileQuery } from '@/entities/tutor'
import { ROUTES } from '@/shared/config'
import { CountBadge } from '@/shared/ui/count-badge'

import { UserHeader } from './UserHeader'

export function TutorHeader() {
  const { t } = useTranslation()
  const { data: tutor, isError } = useGetMyTutorProfileQuery()
  const { data: requests } = useGetMyBookingsQuery({ status: 'pending', page: 1, limit: REQUESTS_PAGE_SIZE })
  const total = requests?.total ?? 0

  return (
    <UserHeader
      navItems={[
        {
          to: ROUTES.tutorRequests,
          label: t('header.requests'),
          Icon: Inbox,
          badge: total > 0 && <CountBadge count={total} label={t('header.newRequests', { total })} />,
        },
        { to: ROUTES.tutorProfileEdit, label: t('header.profile'), Icon: User },
      ]}
      fullName={tutor?.fullName}
      isError={isError}
      roleLabel={t('tutor.role')}
    />
  )
}
