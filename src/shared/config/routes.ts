export const ROUTES = {
  home: '/',
  tutorsCatalog: '/tutors',
  tutorProfile: '/tutors/:tutorId',
  booking: '/tutors/:tutorId/book',
  login: '/login',
  register: '/register',
  myBookings: '/bookings',
  studentProfile: '/profile',
  tutorRequests: '/tutor/requests',
  tutorProfileEdit: '/tutor/profile',
  adminTutors: '/admin/tutors',
  adminBookings: '/admin/bookings',
  adminStats: '/admin/stats',
  forbidden: '/403',
} as const

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES]
