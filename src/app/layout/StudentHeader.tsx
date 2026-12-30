import { useTranslation } from 'react-i18next'
import { Calendar, Search, User } from 'lucide-react'

import { useGetMeQuery } from '@/entities/student'
import { ROUTES } from '@/shared/config'

import { UserHeader } from './UserHeader'

export function StudentHeader() {
  const { t } = useTranslation()
  const { data: student, isError } = useGetMeQuery()

  return (
    <UserHeader
      navItems={[
        { to: ROUTES.tutorsCatalog, label: t('header.tutors'), Icon: Search },
        { to: ROUTES.myBookings, label: t('header.myBookings'), Icon: Calendar },
        { to: ROUTES.studentProfile, label: t('header.profile'), Icon: User },
      ]}
      fullName={student?.fullName}
      isError={isError}
      roleLabel={t('student.role')}
    />
  )
}
