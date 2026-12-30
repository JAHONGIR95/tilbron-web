/** A tutor, exactly as the API returns it (docs/TILBRON_BRIEF.md §5). */
export type Tutor = {
  id: number
  fullName: string
  subjectId: number
  /** Integer, in tiyin. Display only through formatMoney. */
  pricePerHourTiyin: number
  bio: string
  isApproved: boolean
  /** ISO string, UTC. */
  createdAt: string
}

/** The body is { pricePerHourTiyin, bio }; id only says which public tutor to refresh, also after an error. */
export type UpdateMyTutorProfileArgs = Pick<Tutor, 'id' | 'pricePerHourTiyin' | 'bio'>

/** A free one-hour slot (GET /tutors/:id/slots). */
export type TutorSlot = {
  /** ISO string, UTC. */
  startsAt: string
}

export type GetTutorsParams = {
  page?: number
  limit?: number
  subjectId?: number
  /** Upper price bound, in tiyin. */
  maxPrice?: number
}
