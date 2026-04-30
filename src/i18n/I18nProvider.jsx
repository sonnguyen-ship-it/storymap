import { useCallback, useEffect, useMemo, useState } from 'react'
import { I18nContext } from './context.js'
import { messages } from './messages.js'

const STORAGE_KEY = 'storymap-locale'

function detectLocale() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'en' || stored === 'vi') return stored
  } catch {
    // ignore
  }
  if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('vi')) {
    return 'vi'
  }
  return 'en'
}

/**
 * @param {string} template
 * @param {Record<string, string | number | undefined> | undefined} vars
 */
function format(template, vars) {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (_, key) => {
    const v = vars[key]
    return v != null ? String(v) : ''
  })
}

export function I18nProvider({ children }) {
  const [locale, setLocaleState] = useState(detectLocale)

  const setLocale = useCallback((next) => {
    if (next !== 'en' && next !== 'vi') return
    setLocaleState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale === 'vi' ? 'vi' : 'en'
  }, [locale])

  const value = useMemo(() => {
    const table = messages[locale] ?? messages.en
    const fallback = messages.en
    /** @type {(key: string, vars?: Record<string, string | number | undefined>) => string} */
    function t(key, vars) {
      const raw = table[key] ?? fallback[key] ?? key
      return format(raw, vars)
    }
    return { locale, setLocale, t }
  }, [locale, setLocale])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
