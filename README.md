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

`error` answers 500, `notFound` 404 (error body as in the brief), `slow` adds 3 s,
`default` turns the switch off.

From the address bar (applied on page load):

```
http://localhost:5173/tutors?mock=tutors:error
http://localhost:5173/tutors/1?mock=tutor:slow,slots:empty
http://localhost:5173/?mock=reset
```

From the DevTools console, then reload or press "Qayta urinish":

```js
tilbronMocks.set('tutors', 'empty')
tilbronMocks.list()   // { tutors: 'empty' }
tilbronMocks.reset()
```

Built-in cases without a switch: tutor 15 has no free slots, `/tutors/999`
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
