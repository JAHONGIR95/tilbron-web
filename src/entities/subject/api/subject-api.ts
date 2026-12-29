import { baseApi } from '@/shared/api'

import type { Subject } from '../model/types'

export const subjectApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getSubjects: build.query<Subject[], void>({
      query: () => '/subjects',
      providesTags: (result) => [
        { type: 'Subject', id: 'LIST' },
        ...(result ?? []).map(({ id }) => ({ type: 'Subject' as const, id })),
      ],
    }),
  }),
})

export const { useGetSubjectsQuery } = subjectApi
