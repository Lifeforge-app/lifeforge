import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'

/**
 * The UI library's components call `useTranslation()`. The docs are English
 * only and statically rendered, so a minimal instance is enough to let their
 * built-in `t(key, defaultValue)` fallbacks resolve at build time.
 */
if (!i18next.isInitialized) {
  void i18next.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: 'en',
    resources: {},
    interpolation: { escapeValue: false }
  })
}

export default i18next
