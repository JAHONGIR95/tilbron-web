import { baseApi } from '@/shared/api'

import type { Student, UpdateStudentRequest } from '../model/types'

const ME_TAG = { type: 'Profile', id: 'STUDENT' } as const

export const studentApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getMe: build.query<Student, void>({
      query: () => '/students/me',
      providesTags: [ME_TAG],
    }),
    updateMe: build.mutation<Student, UpdateStudentRequest>({
      query: (body) => ({ url: '/students/me', method: 'PATCH', body }),
      invalidatesTags: (_result, error) => (error ? [] : [ME_TAG]),
    }),
  }),
})

export const { useGetMeQuery, useUpdateMeMutation } = studentApi
