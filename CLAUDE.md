# TilBron Web

Frontend for TilBron, a tutor booking platform (students book lessons with tutors).
Backend: `tilbron-api` (NestJS 12, PostgreSQL). This is a learning and portfolio
project: the developer writes the backend connection by hand; you build the UI.

Read before UI work:

- `docs/TILBRON_BRIEF.md` — product, roles, screens, API data shapes, formatting rules
- `docs/TILBRON_DESIGN_SYSTEM.md` — tokens, font, states
- `design/` — exported Claude Design screens (a-public, b-student-tutor, c-admin).
  They are the visual reference. Rebuild them with shadcn/ui; never copy their HTML or
  inline styles into the app.

## Stack

Vite + React 19 + TypeScript (strict), React Router, Redux Toolkit + RTK Query,
React Hook Form + Zod, Tailwind CSS + shadcn/ui, MSW (mock API), Vitest + Testing
Library, react-i18next. Font: Onest via `@fontsource-variable/onest`.
Do not add any other dependency without asking first.

## Architecture: Feature-Sliced Design

Layers: `app` → `pages` → `features` → `entities` → `shared`.

- Imports go only downward. No imports between slices of the same layer.
- Every slice exposes a public API through its `index.ts`; import only from it.
- Path alias: `@/` = `src/`.
- No `widgets` layer unless we agree on it.

## HAND-WRITTEN ZONES — do not create, edit or delete

The developer writes these by hand to learn them:

1. `src/shared/api/**` — base API, base query, token refresh (reauth + mutex)
2. `src/features/auth/api/**` and `src/features/auth/model/**` — login, register,
   logout, refresh, session state, token storage
3. `src/app/router/guards/**` — protected routes and role guards
4. `.env*` files, Vite proxy and CORS settings

If a task needs a change there, stop and tell the developer exactly what is needed
and why. Do not work around it (no copies, no wrappers, no other file doing the same job).

What you may do:

- Build all UI: pages, `features/*/ui`, `entities/*/ui`, `shared/ui`.
- Write entity endpoints in `src/entities/*/api` with `baseApi.injectEndpoints`,
  importing `baseApi` from `@/shared/api`.
- Auth forms are presentational: they take `onSubmit`, `isSubmitting` and
  `serverError` props. Wiring them to the session is the developer's job.
- Write MSW handlers and fixtures in `src/shared/mocks/**`. They must follow the
  API shapes in `docs/TILBRON_BRIEF.md` exactly (field names, status codes,
  error body).

## UI rules

- Use only shadcn/ui components and the design tokens (CSS variables). Never put a
  hex color or a raw Tailwind palette color (`bg-blue-500`) in a component.
- Booking status is always shown as a badge with color AND text:
  `pending` Kutilmoqda, `confirmed` Tasdiqlangan, `completed` Oʻtkazildi,
  `cancelled` Bekor qilingan.
- Every data view has loading (Skeleton), empty and error (with a retry button) states.
- Mobile-first (375 px up to 1280 px). WCAG AA: labels on every field, visible focus,
  keyboard access, `aria-invalid` plus an error message on invalid fields.

## Text and formatting

- UI language: Uzbek (Latin). In oʻ and gʻ use ʻ (U+02BB), never ' or ‘.
  The tutuq belgisi (maʼlumot) is ʼ (U+02BC).
- No hardcoded UI strings in components: use `t('key')`, with keys in
  `src/shared/i18n/locales/uz.json`. Only `uz` exists for now.
- Money: the API sends and receives integers in tiyin (`pricePerHourTiyin`).
  Display only through `formatMoney` in `src/shared/lib` → `150 000 soʻm`.
  Convert to tiyin only when sending to the API. No floating point money.
- Dates: the API uses ISO strings in UTC. Display in `Asia/Tashkent` through
  `formatDateTime` in `src/shared/lib` → `Dushanba, 15-yanvar, 10:00`.
- Phone: `+998 90 123 45 67`.

## Workflow

- For any task touching more than one file, show a plan first and wait.
- After changes run `npm run typecheck`, `npm run lint`, `npm run test -- --run`
  and `npm run build`, and fix what fails before saying you are done.
- Do not commit or push. When a task is done, suggest a Conventional Commits
  message; the developer reviews and commits.
- Never write secrets. Only `.env.example` may hold variable names with fake values.

## Language

- Talk to the developer in Uzbek (Latin script, ʻ in oʻ and gʻ): plans,
  questions, progress notes, final summaries and review reports.
- Keep technical terms and code names in English inside Uzbek text
  (endpoint, mutation, invalidatesTags, tag, reducer, guard, 409),
  do not translate them.
- Code, identifiers and commit messages stay in English.
- Code comments: English.
