import { createContext } from 'react'

/** @typedef {{ locale: 'en' | 'vi', setLocale: (next: 'en' | 'vi') => void, t: (key: string, vars?: Record<string, string | number | undefined>) => string }} I18nValue */

/** @type {import('react').Context<I18nValue | null>} */
export const I18nContext = createContext(null)
