# React + TypeScript + Vite

## Mock API (MSW)

In `npm run dev` every API call is answered by MSW (`src/shared/mocks`) with
realistic fixtures and a 300–600 ms delay. To see the other UI states, switch
one endpoint into another mode. The choice is saved in `localStorage` and
survives reloads.

| Key | Endpoint | Modes |
| --- | --- | --- |
| `subjects` | `GET /subjects` | `empty`, `error`, `slow` |
| `tutors` | `GET /tutors` | `empty`, `error`, `slow` |
| `tutor` | `GET /tutors/:id` | `notFound`, `error`, `slow` |
| `slots` | `GET /tutors/:id/slots` | `empty`, `notFound`, `error`, `slow` |
| `bookings` | `GET /bookings/me` | `empty`, `error`, `slow` |
| `createBooking` | `POST /bookings` | `conflict`, `error`, `slow` |
| `confirmBooking` | `POST /bookings/:id/confirm` | `conflict`, `notFound`, `error`, `slow` |
| `cancelBooking` | `POST /bookings/:id/cancel` | `conflict`, `notFound`, `error`, `slow` |
| `student` | `GET /students/me` | `error`, `slow` |
| `updateStudent` | `PATCH /students/me` | `error`, `slow` |
| `tutorMe` | `GET /tutors/me` | `unapproved`, `error`, `slow` |
| `updateTutorMe` | `PATCH /tutors/me` | `error`, `slow` |
| `pendingTutors` | `GET /admin/tutors` | `empty`, `error`, `slow` |
| `approveTutor` | `POST /tutors/:id/approve` | `conflict`, `notFound`, `error`, `slow` |
| `adminBookings` | `GET /bookings` | `empty`, `error`, `slow` |
| `completeBooking` | `POST /bookings/:id/complete` | `conflict`, `notFound`, `error`, `slow` |

`error` answers 500, `notFound` 404, `conflict` 409 (error body as in the brief), `slow` adds 3 s,
`default` turns the switch off. `unapproved` makes the demo tutor wait for the admin: the profile
page shows the warning, the tutor disappears from the catalog and waits in the admin's list; approving
them there turns the switch off. `confirmBooking:conflict` also cancels that request, as if the student
had been faster. `approveTutor:conflict` and `completeBooking:conflict` also approve that tutor or
complete that lesson, as if another admin had been faster.

From the address bar (applied on page load):

```
http://localhost:5173/tutors?mock=tutors:error
http://localhost:5173/tutors/1?mock=tutor:slow,slots:empty
http://localhost:5173/bookings?mock=role:student,cancelBooking:conflict
http://localhost:5173/tutor/requests?mock=role:tutor,confirmBooking:conflict
http://localhost:5173/tutor/profile?mock=role:tutor,tutorMe:unapproved
http://localhost:5173/admin/tutors?mock=role:admin,approveTutor:conflict
http://localhost:5173/admin/bookings?mock=role:admin,completeBooking:conflict
http://localhost:5173/?mock=reset
```

From the DevTools console, then reload or press "Qayta urinish":

```js
tilbronMocks.set('tutors', 'empty')
tilbronMocks.list()   // { tutors: 'empty' }
tilbronMocks.reset()
```

The header is the guest one by default. Until the real session exists, choose who
is signed in with `?mock=role:student`, `?mock=role:tutor`, `?mock=role:admin` or
`tilbronMocks.role('tutor')` and a reload; `role:guest` or `reset` switches it back.

| Role | Header | `/bookings/me` | `/tutors/me` | Admin endpoints |
| --- | --- | --- | --- | --- |
| `guest` | guest | bookings of the demo student | 403 | 403 |
| `student` | student | bookings of the demo student (Dilnoza Rahimova) | 403 | 403 |
| `tutor` | tutor | requests to the demo tutor (Aziz Karimov, tutor 1) | Aziz Karimov | 403 |
| `admin` | admin | bookings of the demo student | 403 | all tutors and bookings |

The admin endpoints are `GET /admin/tutors`, `POST /tutors/:id/approve`, `GET /bookings`
and `POST /bookings/:id/complete`.

Bookings, tutors and the student's name live in memory: a new booking takes the slot,
a confirm, cancel or complete changes the status, a new price or an approved tutor shows
up in the catalog, and a page reload brings the fixtures back.

Built-in cases without a switch: confirmed lessons in the past, one going on right now
and some in the future (completing those answers 400), tutor 15 has no free slots, `/tutors/999`
is a 404, and subjects Biologiya, Ona tili va adabiyot and Tarix have no tutors.
Tests ignore the switch and override handlers with `server.use(...)`.


This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
