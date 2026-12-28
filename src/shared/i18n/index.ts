import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import uz from './locales/uz.json'

export const defaultNS = 'translation'

export const resources = {
  uz: { translation: uz },
} as const

void i18n.use(initReactI18next).init({
  resources,
  lng: 'uz',
  fallbackLng: 'uz',
  defaultNS,
  interpolation: {
    // React already escapes output.
    escapeValue: false,
  },
  initAsync: false,
})

export { i18n }
