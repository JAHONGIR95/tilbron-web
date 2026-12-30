// Shape: docs/TILBRON_BRIEF.md §5. Prices are integers in tiyin.
// Subjects 5, 6 and 9 have no tutors on purpose (natural empty catalog state).
export type TutorFixture = {
  id: number
  fullName: string
  subjectId: number
  pricePerHourTiyin: number
  bio: string
  isApproved: boolean
  createdAt: string
}

export const tutors: TutorFixture[] = [
  {
    id: 1,
    fullName: 'Aziz Karimov',
    subjectId: 1,
    pricePerHourTiyin: 15_000_000,
    bio: 'IELTS 8.0, 5 yillik tajriba. Grammatika, speaking va imtihonga tayyorlov boʻyicha individual darslar oʻtaman. Har bir darsdan keyin uy vazifasi va yozma ishlaringizga batafsil izoh beraman.\n\nDarslar oʻzbek va ingliz tillarida olib boriladi. Birinchi darsda darajangizni aniqlab, maqsadingizga mos reja tuzamiz.',
    isApproved: true,
    createdAt: '2026-12-10T05:00:00.000Z',
  },
  {
    id: 2,
    fullName: 'Dilnoza Rahimova',
    subjectId: 2,
    pricePerHourTiyin: 12_000_000,
    bio: 'Toshkent davlat universiteti bitiruvchisi. DTM va olimpiadaga tayyorlayman, 7 yillik tajriba.',
    isApproved: true,
    createdAt: '2026-12-10T06:30:00.000Z',
  },
  {
    id: 3,
    fullName: 'Sardor Toshmatov',
    subjectId: 3,
    pricePerHourTiyin: 13_000_000,
    bio: 'Mexanika va elektrni oddiy misollar bilan tushuntiraman. Respublika olimpiadasi sovrindori.',
    isApproved: true,
    createdAt: '2026-12-11T04:15:00.000Z',
  },
  {
    id: 4,
    fullName: 'Madina Yusupova',
    subjectId: 1,
    pricePerHourTiyin: 10_000_000,
    bio: 'Boshlangʻich va oʻrta daraja. Maktab oʻquvchilari bilan 4 yillik tajriba, darslar oʻyin elementlari bilan.',
    isApproved: true,
    createdAt: '2026-12-11T09:00:00.000Z',
  },
  {
    id: 5,
    fullName: 'Jasur Ergashev',
    subjectId: 4,
    pricePerHourTiyin: 11_000_000,
    bio: 'Tibbiyot oliygohlariga kirish imtihoniga tayyorlov. Organik kimyo va masalalar yechish.',
    isApproved: true,
    createdAt: '2026-12-12T05:45:00.000Z',
  },
  {
    id: 6,
    fullName: 'Nilufar Saidova',
    subjectId: 8,
    pricePerHourTiyin: 14_000_000,
    bio: 'Python va algoritmlar asoslari. IT-maktablarga va dasturlash olimpiadalariga tayyorlov.',
    isApproved: true,
    createdAt: '2026-12-12T07:20:00.000Z',
  },
  {
    id: 7,
    fullName: 'Bekzod Nurmatov',
    subjectId: 2,
    pricePerHourTiyin: 9_000_000,
    bio: 'Algebra va geometriya 5–11-sinflar uchun. Maktab dasturidagi boʻshliqlarni tez yopamiz.',
    isApproved: true,
    createdAt: '2026-12-13T04:00:00.000Z',
  },
  {
    id: 8,
    fullName: 'Gulnora Xolmatova',
    subjectId: 7,
    pricePerHourTiyin: 8_000_000,
    bio: 'Rus tili noldan. Soʻzlashuv, grammatika va maktab imtihonlariga tayyorlov, 10 yillik tajriba.',
    isApproved: true,
    createdAt: '2026-12-13T10:10:00.000Z',
  },
  {
    id: 9,
    fullName: 'Otabek Qodirov',
    subjectId: 1,
    pricePerHourTiyin: 20_000_000,
    bio: 'CELTA sertifikati, IELTS 8.5. Akademik yozuv va universitetga hujjat topshirish uchun tayyorlov.',
    isApproved: true,
    createdAt: '2026-12-14T05:00:00.000Z',
  },
  {
    id: 10,
    fullName: 'Shahnoza Mirzayeva',
    subjectId: 4,
    pricePerHourTiyin: 9_500_000,
    bio: 'Umumiy va anorganik kimyo. Laboratoriya ishlarini uyda xavfsiz tajribalar bilan tushuntiraman.',
    isApproved: true,
    createdAt: '2026-12-14T08:40:00.000Z',
  },
  {
    id: 11,
    fullName: 'Ulugʻbek Rasulov',
    subjectId: 3,
    pricePerHourTiyin: 16_000_000,
    bio: 'Fizika va astronomiya. Xalqaro olimpiadalarga tayyorlagan, oʻquvchilarim oltin medal olgan.',
    isApproved: true,
    createdAt: '2026-12-15T06:00:00.000Z',
  },
  {
    id: 12,
    fullName: 'Kamola Abdullayeva',
    subjectId: 8,
    pricePerHourTiyin: 17_500_000,
    bio: 'Veb-dasturlash: HTML, CSS va JavaScript. Kichik loyihalar orqali amaliy oʻrganamiz.',
    isApproved: true,
    createdAt: '2026-12-15T09:30:00.000Z',
  },
  {
    id: 13,
    fullName: 'Rustam Hamidov',
    subjectId: 2,
    pricePerHourTiyin: 18_000_000,
    bio: 'Oliy matematika va SAT Math. Talabalar va abituriyentlar uchun chuqurlashtirilgan kurs.',
    isApproved: true,
    createdAt: '2026-12-16T04:20:00.000Z',
  },
  {
    id: 14,
    fullName: 'Zarina Ismoilova',
    subjectId: 7,
    pricePerHourTiyin: 10_500_000,
    bio: 'Rus adabiyoti va insho yozish. Darslar suhbat shaklida, har hafta yangi matn bilan.',
    isApproved: true,
    createdAt: '2026-12-16T11:00:00.000Z',
  },
  {
    // Approved, but has no free slots (empty slots state on the profile).
    id: 15,
    fullName: 'Fotima Oʻrinboyeva',
    subjectId: 1,
    pricePerHourTiyin: 12_500_000,
    bio: 'Bolalar uchun ingliz tili, 6–10 yosh. Qoʻshiqlar, rasmlar va oʻyinlar bilan.',
    isApproved: true,
    createdAt: '2026-12-17T05:00:00.000Z',
  },
  {
    id: 16,
    fullName: 'Javlon Saidov',
    subjectId: 3,
    pricePerHourTiyin: 8_500_000,
    bio: 'Maktab fizikasi 7–9-sinflar. Masalalarni bosqichma-bosqich yechishni oʻrgataman.',
    isApproved: true,
    createdAt: '2026-12-17T07:45:00.000Z',
  },
  {
    // Not approved yet: hidden from the public list and profile.
    id: 17,
    fullName: 'Sherzod Aliyev',
    subjectId: 2,
    pricePerHourTiyin: 11_000_000,
    bio: 'Matematika boʻyicha yosh ustoz, ariza koʻrib chiqilmoqda.',
    isApproved: false,
    createdAt: '2026-12-20T05:00:00.000Z',
  },
  {
    id: 18,
    fullName: 'Malika Tursunova',
    subjectId: 4,
    pricePerHourTiyin: 13_500_000,
    bio: 'Kimyo va biologiya, ariza koʻrib chiqilmoqda.',
    isApproved: false,
    createdAt: '2026-12-21T05:00:00.000Z',
  },
]

/** Who is signed in when the dev role is "tutor". */
export const DEMO_TUTOR_ID = 1

/** Approved tutors that have no free slots. */
export const TUTOR_IDS_WITHOUT_SLOTS = new Set([15])
