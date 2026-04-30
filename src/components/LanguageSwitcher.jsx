import { useI18n } from '../i18n/useI18n.js'

export default function LanguageSwitcher({ className = '' }) {
  const { locale, setLocale, t } = useI18n()

  return (
    <div
      className={`inline-flex items-center rounded-full bg-zinc-100 p-0.5 ring-1 ring-zinc-200/80 ${className}`}
      role="group"
      aria-label={t('lang.switch')}
    >
      <button
        type="button"
        onClick={() => setLocale('en')}
        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide transition ${
          locale === 'en'
            ? 'bg-white text-zinc-900 shadow-sm'
            : 'text-zinc-500 hover:text-zinc-700'
        }`}
        title={t('lang.en')}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale('vi')}
        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide transition ${
          locale === 'vi'
            ? 'bg-white text-zinc-900 shadow-sm'
            : 'text-zinc-500 hover:text-zinc-700'
        }`}
        title={t('lang.vi')}
      >
        VI
      </button>
    </div>
  )
}
