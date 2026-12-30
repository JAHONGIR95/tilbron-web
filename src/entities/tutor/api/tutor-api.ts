import { baseApi } from '@/shared/api'
import type { Paginated } from '@/shared/lib'

import type { GetTutorsParams, Tutor, TutorSlot } from '../model/types'

/** Drops undefined values so they never reach the query string. */
function toQueryParams(params: GetTutorsParams): Record<string, number> {
  return Object.fromEntries(
    Object.entries(params).filter((entry): entry is [string, number] => entry[1] !== undefined),
  )
}

export const tutorApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getTutors: build.query<Paginated<Tutor>, GetTutorsParams>({
      query: (params) => ({ url: '/tutors', params: toQueryParams(params) }),
      providesTags: (result) => [
        { type: 'Tutor', id: 'LIST' },
        ...(result?.items ?? []).map(({ id }) => ({ type: 'Tutor' as const, id })),
      ],
    }),
    getTutor: build.query<Tutor, number>({
      query: (id) => `/tutors/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Tutor', id }],
    }),
    getTutorSlots: build.query<TutorSlot[], number>({
      query: (id) => `/tutors/${id}/slots`,
      providesTags: (_result, _error, id) => [{ type: 'Slot', id }],
    }),
  }),
})

export const { useGetTutorsQuery, useGetTutorQuery, useGetTutorSlotsQuery } = tutorApi
