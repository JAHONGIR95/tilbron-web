import type { RouteObject } from 'react-router'

import { AdminBookingsPage } from '@/pages/admin-bookings'
import { AdminStatsPage } from '@/pages/admin-stats'
import { AdminTutorsPage } from '@/pages/admin-tutors'
import { BookingPage } from '@/pages/booking'
import { ForbiddenPage } from '@/pages/forbidden'
import { HomePage } from '@/pages/home'
import { LoginPage } from '@/pages/login'
import { MyBookingsPage } from '@/pages/my-bookings'
import { NotFoundPage } from '@/pages/not-found'
import { RegisterPage } from '@/pages/register'
import { StudentProfilePage } from '@/pages/student-profile'
import { TutorProfilePage } from '@/pages/tutor-profile'
import { TutorProfileEditPage } from '@/pages/tutor-profile-edit'
import { TutorRequestsPage } from '@/pages/tutor-requests'
import { TutorsCatalogPage } from '@/pages/tutors-catalog'
import { ROUTES } from '@/shared/config'

import { ContainerLayout, RootLayout } from './RootLayout'

// No guards here on purpose: role guards live in ./guards (hand-written).
export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [
      // Public, full-bleed sections
      { path: ROUTES.home, element: <HomePage /> },
      {
        element: <ContainerLayout />,
        children: [
          // Public
          { path: ROUTES.tutorsCatalog, element: <TutorsCatalogPage /> },
          { path: ROUTES.tutorProfile, element: <TutorProfilePage /> },
          // Auth
          { path: ROUTES.login, element: <LoginPage /> },
          { path: ROUTES.register, element: <RegisterPage /> },
          // Student
          { path: ROUTES.booking, element: <BookingPage /> },
          { path: ROUTES.myBookings, element: <MyBookingsPage /> },
          { path: ROUTES.studentProfile, element: <StudentProfilePage /> },
          // Tutor
          { path: ROUTES.tutorRequests, element: <TutorRequestsPage /> },
          { path: ROUTES.tutorProfileEdit, element: <TutorProfileEditPage /> },
          // Admin
          { path: ROUTES.adminTutors, element: <AdminTutorsPage /> },
          { path: ROUTES.adminBookings, element: <AdminBookingsPage /> },
          { path: ROUTES.adminStats, element: <AdminStatsPage /> },
          // Common
          { path: ROUTES.forbidden, element: <ForbiddenPage /> },
        ],
      },
      // Centred in the free space, as in NotFound.dc
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
