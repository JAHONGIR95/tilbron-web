import { type BookingFixture, createBookings } from './fixtures/bookings'
import { generateSlots } from './fixtures/slots'
import { demoStudent, otherStudents, type StudentFixture } from './fixtures/students'
import { DEMO_TUTOR_ID, TUTOR_IDS_WITHOUT_SLOTS, type TutorFixture, tutors } from './fixtures/tutors'

// Mutable state behind the mocked endpoints: a booking really takes a slot, a
// cancel really frees it, and an approved tutor or a new price shows up in the
// catalog. It lives in memory: a page reload (and resetDb() after every test) brings the
// fixtures back.

type Db = {
  student: StudentFixture
  tutors: TutorFixture[]
  bookings: BookingFixture[]
  /** Slots taken by other students, "tutorId startsAt"; not in the demo student's list. */
  takenByOthers: Set<string>
}

function createDb(): Db {
  return {
    student: { ...demoStudent },
    tutors: tutors.map((tutor) => ({ ...tutor })),
    bookings: createBookings(demoStudent.id),
    takenByOthers: new Set(),
  }
}

let db = createDb()

export function resetDb() {
  db = createDb()
}

export const getStudent = () => db.student

export function renameStudent(fullName: string): StudentFixture {
  db.student = { ...db.student, fullName }
  return db.student
}

export const listTutors = () => db.tutors

/** The signed-in tutor (dev role "tutor"). */
export const getMyTutor = () => db.tutors.find((tutor) => tutor.id === DEMO_TUTOR_ID)!

export function updateMyTutor(changes: Pick<TutorFixture, 'pricePerHourTiyin' | 'bio'>): TutorFixture {
  db.tutors = db.tutors.map((tutor) => (tutor.id === DEMO_TUTOR_ID ? { ...tutor, ...changes } : tutor))
  return getMyTutor()
}

export function setTutorApproved(id: number): TutorFixture {
  db.tutors = db.tutors.map((tutor) => (tutor.id === id ? { ...tutor, isApproved: true } : tutor))
  return db.tutors.find((tutor) => tutor.id === id)!
}

/** Whose bookings: the demo student's or the demo tutor's. */
export type BookingSide = 'student' | 'tutor'

const listOwnBookings = (side: BookingSide) =>
  db.bookings.filter((b) => (side === 'tutor' ? b.tutorId === DEMO_TUTOR_ID : b.studentId === db.student.id))

/** Only a booking of that side: nobody can confirm or cancel somebody else's. */
export const findBooking = (id: number | undefined, side: BookingSide) =>
  listOwnBookings(side).find((booking) => booking.id === id)

/** Any booking: only the admin may ask for it. */
export const findAnyBooking = (id: number | undefined) => db.bookings.find((booking) => booking.id === id)

/** Adds "tutor" and "student" to every booking. */
function joinSides(bookings: BookingFixture[]) {
  const students = [db.student, ...otherStudents]
  return bookings.flatMap((booking) => {
    const tutor = db.tutors.find((t) => t.id === booking.tutorId)
    const student = students.find((s) => s.id === booking.studentId)
    if (!tutor || !student) return []
    const { subjectId, pricePerHourTiyin } = tutor
    return [
      {
        ...booking,
        tutor: { id: tutor.id, fullName: tutor.fullName, subjectId, pricePerHourTiyin },
        student: { id: student.id, fullName: student.fullName },
      },
    ]
  })
}

/** GET /bookings/me items: newest startsAt first, with tutor and student joined. */
export const listMyBookings = (side: BookingSide = 'student') =>
  joinSides(listOwnBookings(side).toSorted((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt)))

/** GET /bookings items (admin): everybody's, oldest startsAt first. */
export const listAllBookings = () =>
  joinSides(db.bookings.toSorted((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt)))

/** Generated slots minus the ones taken by an active (pending or confirmed) booking. */
export function listFreeSlots(tutorId: number): Array<{ startsAt: string }> {
  if (TUTOR_IDS_WITHOUT_SLOTS.has(tutorId)) return []
  const taken = new Set(
    db.bookings
      .filter((b) => b.tutorId === tutorId && (b.status === 'pending' || b.status === 'confirmed'))
      .map((b) => b.startsAt),
  )
  return generateSlots(tutorId).filter(
    ({ startsAt }) => !taken.has(startsAt) && !db.takenByOthers.has(`${tutorId} ${startsAt}`),
  )
}

/** Another student was faster: the slot disappears without a booking of ours. */
export function takeSlotByOther(tutorId: number, startsAt: string) {
  db.takenByOthers.add(`${tutorId} ${startsAt}`)
}

export function insertBooking(tutorId: number, startsAt: string): BookingFixture {
  const booking: BookingFixture = {
    id: Math.max(...db.bookings.map((b) => b.id)) + 1,
    studentId: db.student.id,
    tutorId,
    startsAt,
    status: 'pending',
    createdAt: new Date().toISOString(),
  }
  db.bookings = [...db.bookings, booking]
  return booking
}

export function setBookingStatus(id: number, status: BookingFixture['status']): BookingFixture {
  db.bookings = db.bookings.map((b) => (b.id === id ? { ...b, status } : b))
  return db.bookings.find((b) => b.id === id)!
}
