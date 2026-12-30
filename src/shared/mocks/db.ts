import { type BookingFixture, createBookings } from './fixtures/bookings'
import { generateSlots } from './fixtures/slots'
import { demoStudent, type StudentFixture } from './fixtures/students'
import { TUTOR_IDS_WITHOUT_SLOTS, tutors } from './fixtures/tutors'

// Mutable state behind the mocked endpoints, so a booking really takes a slot
// and a cancel really frees it. It lives in memory: a page reload (and resetDb()
// after every test) brings the fixtures back.

type Db = {
  student: StudentFixture
  bookings: BookingFixture[]
  /** Slots taken by other students, "tutorId startsAt"; not in the demo student's list. */
  takenByOthers: Set<string>
}

function createDb(): Db {
  return { student: { ...demoStudent }, bookings: createBookings(demoStudent.id), takenByOthers: new Set() }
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

export const findBooking = (id: number | undefined) => db.bookings.find((booking) => booking.id === id)

/** GET /bookings/me items: newest startsAt first, with tutor and student joined. */
export function listMyBookings() {
  const { id, fullName } = db.student
  return db.bookings
    .toSorted((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt))
    .flatMap((booking) => {
      const tutor = tutors.find((t) => t.id === booking.tutorId)
      if (!tutor) return []
      const { subjectId, pricePerHourTiyin } = tutor
      return [
        {
          ...booking,
          tutor: { id: tutor.id, fullName: tutor.fullName, subjectId, pricePerHourTiyin },
          student: { id, fullName },
        },
      ]
    })
}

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
