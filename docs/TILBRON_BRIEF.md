# TilBron — mahsulot va dizayn brifi

Bu hujjat TilBron veb-ilovasi (`tilbron-web`) uchun dizayn va frontend ishlarining yagona manbai. Dizayn chizishda ham, kod yozishda ham shu hujjatga tayaning.

## 1. Mahsulot

**TilBron** — O'zbekistondagi o'quvchilar uchun ustoz topish va dars band qilish platformasi. Barcha fanlar bo'yicha (ingliz tili, matematika, fizika va boshqalar).

- O'quvchi ustozni fan va narx bo'yicha topadi, uning profilini ko'radi va bo'sh vaqtlaridan birini band qiladi.
- Ustoz o'zi ro'yxatdan o'tadi, admin uni tasdiqlagandan keyin katalogda ko'rinadi. Ustoz kelgan so'rovlarni tasdiqlaydi yoki bekor qiladi.
- Admin ustozlarni tasdiqlaydi va o'tgan darslarni yakunlaydi.
- **MVP'da onlayn to'lov yo'q.** Platforma faqat bog'lovchi vazifasini bajaradi.

**Ohang:** ishonchli, iliq, zamonaviy, ta'limga oid. Ortiqcha bezaksiz, toza va tushunarli. Foydalanuvchilarning ko'pchiligi telefondan kiradi.

## 2. Rollar

| Rol | Kim | Nima qila oladi |
| --- | --- | --- |
| Mehmon | Tizimga kirmagan har kim | Bosh sahifa, ustozlar katalogi, ustoz profili |
| O'quvchi (`student`) | Ro'yxatdan o'tgan o'quvchi | Dars band qilish, o'z band qilishlarini ko'rish va bekor qilish, profilini tahrirlash |
| Ustoz (`tutor`) | Ro'yxatdan o'tgan ustoz | Kelgan so'rovlarni tasdiqlash yoki bekor qilish, profilini tahrirlash |
| Admin (`admin`) | Platforma xodimi | Ustozlarni tasdiqlash, darslarni yakunlash. Keyinroq: statistika paneli |

## 3. Ekranlar

Har bir ekran uchun **bo'sh holat**, **yuklanish holati** va **xato holati** ham chizilishi kerak.

### Hammaga ochiq

1. **Bosh sahifa** — qisqa tanishtiruv ("Oʻzingizga mos ustozni toping"), fanlar ro'yxati, tanlangan 6 ta ustoz, "Qanday ishlaydi" (3 qadam), ro'yxatdan o'tishga chaqiruv.
2. **Ustozlar katalogi** — fan bo'yicha filtr, maksimal narx bo'yicha filtr, ustoz kartochkalari (ism, fan, narx, qisqa bio), sahifalash.
3. **Ustoz profili** — ism, fan, narx, bio, **bo'sh vaqtlar** (kunlar bo'yicha guruhlangan vaqt tugmalari, masalan "Dushanba, 15-yanvar: 10:00, 11:00, 14:00"), "Band qilish" tugmasi.

### Autentifikatsiya

4. **Kirish** — telefon (`+998` bilan), parol. Xato: "Telefon yoki parol notoʻgʻri".
5. **Ro'yxatdan o'tish** — rol tanlash (o'quvchi yoki ustoz), ism, telefon, parol. Ustoz uchun qo'shimcha: fan, soatlik narx, bio. Ustozga ro'yxatdan o'tgandan keyin xabar: "Arizangiz admin tomonidan koʻrib chiqiladi".

### O'quvchi

6. **Mening band qilishlarim** — ro'yxat: ustoz, fan, sana va vaqt, status. `pending` va `confirmed` holatidagi band qilishlarda "Bekor qilish" tugmasi (tasdiqlash oynasi bilan).
7. **Band qilish** — ustoz profilidan tanlangan vaqt, tasdiqlash oynasi, muvaffaqiyat xabari. Agar vaqt band bo'lib qolsa (409): "Bu vaqt band. Boshqa vaqtni tanlang".
8. **Profil** — ism (tahrirlanadi), telefon (faqat ko'rsatiladi).

### Ustoz

9. **Kelgan so'rovlar** — `pending` band qilishlar ro'yxati: o'quvchi ismi, sana va vaqt. "Tasdiqlash" va "Bekor qilish" tugmalari. Alohida tab: tasdiqlangan darslar.
10. **Profilni tahrirlash** — soatlik narx, bio. Tasdiqlanmagan ustoz uchun ogohlantirish: "Profilingiz hali tasdiqlanmagan".

### Admin

11. **Ustozlarni tasdiqlash** — tasdiq kutayotgan ustozlar jadvali (ism, fan, narx, ro'yxatdan o'tgan sana), "Tasdiqlash" tugmasi.
12. **Darslarni yakunlash** — `confirmed` holatidagi darslar jadvali, "Yakunlash" tugmasi.
13. **Statistika paneli** — keyingi bosqichda: statuslar bo'yicha band qilishlar soni, tasdiq kutayotgan ustozlar, eng faol fanlar.

### Umumiy

- **Yuqori menyu** — rolga qarab o'zgaradi. Mehmonda: "Kirish", "Roʻyxatdan oʻtish". Kirgan foydalanuvchida: rolga mos bo'limlar va "Chiqish".
- **403 sahifasi** ("Bu sahifaga ruxsatingiz yoʻq"), **404 sahifasi**.
- **Toast xabarlari** — muvaffaqiyat va xatolar uchun.

## 4. Band qilish statuslari

| Status | Matn | Ma'nosi | Rang ma'nosi |
| --- | --- | --- | --- |
| `pending` | Kutilmoqda | Ustoz hali javob bermagan | Ogohlantiruvchi (sariq/amber) |
| `confirmed` | Tasdiqlangan | Ustoz tasdiqladi | Ma'lumot (ko'k) |
| `completed` | Oʻtkazildi | Dars bo'lib o'tdi | Muvaffaqiyat (yashil) |
| `cancelled` | Bekor qilingan | Bekor qilindi | Neytral (kulrang) |

Status faqat rang bilan emas, **matn bilan ham** ko'rsatiladi (rang ko'rmaydigan foydalanuvchilar uchun).

## 5. Ma'lumotlar shakli (API)

**Pul tiyinda.** API barcha summalarni **tiyinda, butun son** ko'rinishida qabul qiladi va qaytaradi. Frontend ko'rsatishda 100 ga bo'ladi.

```json
// Ustoz
{
  "id": 1,
  "fullName": "Aziz Karimov",
  "subjectId": 1,
  "pricePerHourTiyin": 15000000,
  "bio": "IELTS 8.0, 5 yillik tajriba",
  "isApproved": true,
  "createdAt": "2026-12-10T05:00:00.000Z"
}

// Fan
{ "id": 1, "name": "Ingliz tili" }

// Band qilish
{
  "id": 28,
  "studentId": 3,
  "tutorId": 13,
  "startsAt": "2030-01-20T05:00:00.000Z",
  "status": "pending",
  "createdAt": "2026-12-23T07:17:52.379Z"
}

// Boʻsh vaqt — GET /tutors/:id/slots: keyingi 7 kun, bir soatlik boʻsh vaqtlar (UTC)
[{ "startsAt": "2030-01-20T05:00:00.000Z" }]

// Sahifalangan ro'yxat
{ "items": [], "total": 42, "page": 1, "limit": 20 }

// Joriy foydalanuvchi (GET /auth/me)
{ "sub": 4, "role": "student" }

// Roʻyxatdan oʻtish (POST /auth/register)
// "tutor" faqat role = "tutor" boʻlganda yuboriladi.
// Telefon: +998 va 9 ta raqam. Narx tiyinda (150 000 soʻm → 15000000).
{
  "role": "tutor",
  "fullName": "Aziz Karimov",
  "phone": "+998901234567",
  "password": "…",
  "tutor": { "subjectId": 1, "pricePerHourTiyin": 15000000, "bio": "…" }
}

// Kirish (POST /auth/login) → { "accessToken": "…" }
// Notoʻgʻri telefon yoki parol: 401. Ekranda: "Telefon yoki parol notoʻgʻri"
// (tilbron-api hozir matnni ASCII apostrof bilan yuboradi, shuning uchun
// frontend 401 uchun oʻz matnini koʻrsatadi)
{ "phone": "+998901234567", "password": "…" }

// Mening band qilishlarim (GET /bookings/me?page&limit&status) → sahifalangan roʻyxat.
// Oʻquvchiga oʻzi qilgan, ustozga oʻziga kelgan band qilishlar qaytadi.
// status ixtiyoriy filtr: pending | confirmed | completed | cancelled; "total" ham shu filtr boʻyicha.
// Har bir element — Band qilish + "tutor" va "student". Tartib: eng yangi startsAt birinchi.
{
  "items": [
    {
      "id": 28,
      "studentId": 3,
      "tutorId": 13,
      "startsAt": "2030-01-20T05:00:00.000Z",
      "status": "pending",
      "createdAt": "2026-12-23T07:17:52.379Z",
      "tutor": { "id": 13, "fullName": "Rustam Hamidov", "subjectId": 2, "pricePerHourTiyin": 18000000 },
      "student": { "id": 3, "fullName": "Dilnoza Rahimova" }
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 20
}

// Band qilish yaratish (POST /bookings) → 201, Band qilish.
// studentId yuborilmaydi: backend uni tokenʼdan oladi. startsAt kelajakda boʻlishi kerak (400).
// Vaqt band boʻlsa: 409.
{ "tutorId": 13, "startsAt": "2030-01-20T05:00:00.000Z" }

// Bekor qilish (POST /bookings/:id/cancel), body yoʻq → 200, Band qilish ("status": "cancelled").
// Faqat pending va confirmed holatidan. Holat bunga endi yoʻl qoʻymasa: 409.

// Tasdiqlash (POST /bookings/:id/confirm), faqat ustoz, body yoʻq → 200, Band qilish ("status": "confirmed").
// Faqat pending holatidan. Holat bunga endi yoʻl qoʻymasa (masalan, oʻquvchi bekor qilgan): 409.

// Barcha band qilishlar (GET /bookings?page&limit&status), faqat admin → sahifalangan roʻyxat.
// Elementlar GET /bookings/me dagi bilan bir xil ("tutor" va "student" bilan), status ham shunday ixtiyoriy filtr.
// Tartib: eng eski startsAt birinchi, shunda yakunlanishi kerak boʻlgan oʻtgan darslar yuqorida turadi.

// Yakunlash (POST /bookings/:id/complete), faqat admin, body yoʻq → 200, Band qilish ("status": "completed").
// Faqat confirmed holatidan. Holat bunga endi yoʻl qoʻymasa: 409.
// Dars hali tugamagan boʻlsa (startsAt + 1 soat kelajakda): 400. Avval holat (409), keyin vaqt (400) tekshiriladi.

// Oʻquvchi profili (GET /students/me)
{ "id": 3, "fullName": "Dilnoza Rahimova", "phone": "+998901234567" }

// Profilni saqlash (PATCH /students/me) → 200, GET /students/me bilan bir xil shakl.
// fullName: 2–100 belgi. Telefon oʻzgartirilmaydi.
{ "fullName": "Dilnoza Rahimova" }

// Ustozning oʻz profili (GET /tutors/me), faqat ustoz → Ustoz (yuqoridagi shakl).
// "isApproved": false boʻlsa ham qaytadi; bunday ustoz GET /tutors va GET /tutors/:id da koʻrinmaydi.

// Ustoz profilini saqlash (PATCH /tutors/me) → 200, Ustoz.
// pricePerHourTiyin: 1000000–200000000 (10 000–2 000 000 soʻm). bio: 50–500 belgi. Notoʻgʻri qiymat: 400.
{ "pricePerHourTiyin": 15000000, "bio": "IELTS 8.0, 5 yillik tajriba. Darslar suhbat va yozma mashqlar bilan oʻtadi." }

// Tasdiq kutayotgan ustozlar (GET /admin/tutors?status=pending&page&limit), faqat admin → sahifalangan Ustoz roʻyxati.
// Tartib: eng eski createdAt birinchi. Ochiq GET /tutors tasdiqlanmagan ustozni hech qachon qaytarmaydi.
// Nega alohida: admin routeʼni role guard himoya qiladi, ochiq endpoint ichidagi if emas.

// Ustozni tasdiqlash (POST /tutors/:id/approve), faqat admin, body yoʻq → 200, Ustoz ("isApproved": true).
// Allaqachon tasdiqlangan boʻlsa: 409.

// Xato
{ "message": "Bu vaqt band", "error": "Conflict", "statusCode": 409 }
```

## 6. Endpointlar

| Ekran | Endpoint |
| --- | --- |
| Bosh sahifa | `GET /subjects`, `GET /tutors?limit=6` |
| Katalog | `GET /tutors?page&limit&maxPrice&subjectId` |
| Ustoz profili | `GET /tutors/:id`, `GET /tutors/:id/slots` |
| Kirish | `POST /auth/login` → `{ accessToken }` |
| Ro'yxatdan o'tish | `POST /auth/register` |
| Mening band qilishlarim | `GET /bookings/me`, `POST /bookings/:id/cancel` |
| Band qilish | `POST /bookings` |
| O'quvchi profili | `GET /students/me`, `PATCH /students/me` |
| Kelgan so'rovlar | `GET /bookings/me?status=pending\|confirmed`, `POST /bookings/:id/confirm`, `POST /bookings/:id/cancel` |
| Ustoz profili (tahrir) | `GET /tutors/me`, `PATCH /tutors/me` |
| Ustozlarni tasdiqlash | `GET /admin/tutors?status=pending`, `POST /tutors/:id/approve` |
| Darslarni yakunlash | `GET /bookings?status=confirmed`, `POST /bookings/:id/complete` |
| Barcha sahifalar | `GET /auth/me` |

Xato kodlari: `400` noto'g'ri ma'lumot, `401` kirish kerak, `403` ruxsat yo'q, `404` topilmadi, `409` ziddiyat (vaqt band, holat o'zgargan).

## 7. Formatlash qoidalari

- **Til:** faqat o'zbek tili, lotin yozuvi. `oʻ` va `gʻ` harflarida **ʻ (U+02BB)** belgisi ishlatiladi, oddiy apostrof (`'`) emas. Tanlangan shrift bu belgini qo'llab-quvvatlashi shart.
- **Narx:** `150 000 soʻm / soat` (minglar boʻlinmaydigan boʻshliq, U+00A0 bilan ajratiladi; “soʻm” oldidan ham U+00A0).
- **Sana va vaqt:** `Dushanba, 15-yanvar, 10:00`. API vaqtni UTC'da beradi, frontend uni Toshkent vaqtiga (UTC+5) aylantiradi.
- **Telefon:** `+998 90 123 45 67`.
- Keyinchalik rus tili qo'shilishi mumkin: matnlar komponentlarning ichiga qotirib yozilmasin.

## 8. Texnik cheklovlar

- Stack: React + TypeScript, **shadcn/ui** komponentlari va **Tailwind CSS**. Dizayn shu kutubxonaning komponentlari (Button, Input, Select, Card, Badge, Table, Dialog, Tabs, Toast, Skeleton) asosida quriladi.
- Ranglar va o'lchamlar shadcn/ui'ning CSS o'zgaruvchilari (`--primary`, `--background`, `--radius` va hokazo) ko'rinishida beriladi.
- **Mobil birinchi:** avval 375 px kenglik, keyin planshet va desktop.
- **Accessibility:** WCAG AA kontrast, barcha elementlar klaviatura bilan boshqariladi, formalarda label va xato matnlari bor.
- Avval yorug' (light) tema. Qorong'i tema keyin qo'shiladi, shuning uchun ranglar CSS o'zgaruvchilari orqali beriladi.
