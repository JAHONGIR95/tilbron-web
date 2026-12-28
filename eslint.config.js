import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

// Feature-Sliced Design import rules (no extra plugin).
// - Import a slice only through its public API (index.ts): no `@/pages/x/ui/...`.
// - Imports go only downward: app → pages → features → entities → shared.
// - Inside a layer, slices do not import each other (use relative imports within a slice).
const noDeepSliceImports = {
  group: ['@/pages/*/**', '@/features/*/**', '@/entities/*/**'],
  message: 'Import a slice only through its public API (index.ts).',
}
const layer = (name) => ({ group: [`@/${name}`, `@/${name}/**`] })

function fsdRules(files, forbidden, message) {
  return {
    files,
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            noDeepSliceImports,
            ...(forbidden.length
              ? [{ group: forbidden.flatMap((l) => layer(l).group), message }]
              : []),
          ],
        },
      ],
    },
  }
}

export default defineConfig([
  globalIgnores(['dist', 'design', 'public/mockServiceWorker.js']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  fsdRules(['src/app/**'], [], ''),
  fsdRules(['src/pages/**'], ['app', 'pages'], 'pages may import only features, entities and shared.'),
  fsdRules(['src/features/**'], ['app', 'pages', 'features'], 'features may import only entities and shared.'),
  fsdRules(['src/entities/**'], ['app', 'pages', 'features', 'entities'], 'entities may import only shared.'),
  fsdRules(['src/shared/**'], ['app', 'pages', 'features', 'entities'], 'shared may not import from higher layers.'),
  {
    // shadcn components export variants (buttonVariants etc.) next to components.
    files: ['src/shared/ui/**'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
])
