import { baseApi } from '@/shared/api'
import type { Paginated } from '@/shared/lib'

import type { GetTutorsParams, Tutor, TutorSlot, UpdateMyTutorProfileArgs } from '../model/types'

const ME_TAG = { type: 'Profile', id: 'TUTOR' } as const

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
    getMyTutorProfile: build.query<Tutor, void>({
      query: () => '/tutors/me',
      providesTags: [ME_TAG],
    }),
    /**
     * The catalog and the public profile show the same price and bio, so they are
     * read again too. On errors as well: a lost response may still have been saved.
     */
    updateMyTutorProfile: build.mutation<Tutor, UpdateMyTutorProfileArgs>({
      query: ({ pricePerHourTiyin, bio }) => ({
        url: '/tutors/me',
        method: 'PATCH',
        body: { pricePerHourTiyin, bio },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        ME_TAG,
        { type: 'Tutor', id },
        { type: 'Tutor', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetTutorsQuery,
  useGetTutorQuery,
  useGetTutorSlotsQuery,
  useGetMyTutorProfileQuery,
  useUpdateMyTutorProfileMutation,
} = tutorApi
