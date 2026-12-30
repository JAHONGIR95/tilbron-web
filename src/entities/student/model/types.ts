/** The signed-in student, as GET /students/me returns it (docs/TILBRON_BRIEF.md §5). */
export type Student = {
  id: number
  fullName: string
  /** "+998901234567". Display only through formatPhone. */
  phone: string
}

export type UpdateStudentRequest = { fullName: string }
