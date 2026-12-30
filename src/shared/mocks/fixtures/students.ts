// Shape: docs/TILBRON_BRIEF.md §5, GET /students/me.
export type StudentFixture = { id: number; fullName: string; phone: string }

export const demoStudent: StudentFixture = {
  id: 3,
  fullName: 'Dilnoza Rahimova',
  phone: '+998901234567',
}

/** Other students with a booking at the demo tutor. The API shows only their id and name. */
export const otherStudents: Array<Pick<StudentFixture, 'id' | 'fullName'>> = [
  { id: 4, fullName: 'Bekzod Olimov' },
  { id: 5, fullName: 'Madina Qodirova' },
  { id: 6, fullName: 'Shahnoza Ergasheva' },
  { id: 7, fullName: 'Otabek Nazarov' },
]
