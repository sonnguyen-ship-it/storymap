import { useEffect, useMemo, useState } from 'react'
import { useI18n } from '../i18n/useI18n.js'
import { supabase, supabaseInitError } from '../lib/supabase'
import LanguageSwitcher from '../components/LanguageSwitcher'

export default function Login({ onSwitchToSignup, onLoggedIn }) {
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Dev only: pre-fill from .env (password field stays type="password" — not visible).
  useEffect(() => {
    if (!import.meta.env.DEV) return
    const devEmail = import.meta.env.VITE_DEV_LOGIN_EMAIL
    const devPassword = import.meta.env.VITE_DEV_LOGIN_PASSWORD
    if (typeof devEmail === 'string' && devEmail.trim()) setEmail(devEmail.trim())
    if (typeof devPassword === 'string' && devPassword) setPassword(devPassword)
  }, [])

  const canSubmit = useMemo(() => email.trim() && password.trim(), [email, password])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (!supabase) throw new Error(supabaseInitError ?? 'Supabase is not configured')
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (signInError) throw signInError

      onLoggedIn?.()
    } catch (err) {
      setError(err?.message ?? t('auth.loginFailed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="notranslate relative flex min-h-screen items-center justify-center bg-[#ebebeb] p-6 text-zinc-900"
      translate="no"
    >
      <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
        <LanguageSwitcher />
      </div>
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white p-8 shadow-xl ring-1 ring-zinc-200/80">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">{t('common.storyMap')}</h1>
        <p className="mt-1 text-sm text-zinc-500">{t('auth.logInSubtitle')}</p>

        <form className="mt-8 space-y-4" onSubmit={onSubmit}>
          <div className="space-y-1.5">
            <label className="text-xs font-medium uppercase tracking-wide text-zinc-400">{t('auth.email')}</label>
            <input
              className="sm-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              autoComplete="email"
              placeholder={t('auth.emailPlaceholder')}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium uppercase tracking-wide text-zinc-400">{t('auth.password')}</label>
            <input
              className="sm-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              autoComplete="current-password"
              placeholder={t('auth.passwordPlaceholder')}
              required
            />
          </div>

          {error ? (
            <div className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200/80">{error}</div>
          ) : null}
          {supabaseInitError ? (
            <div className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900 ring-1 ring-amber-200/80">
              {supabaseInitError}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={!canSubmit || loading || !!supabaseInitError}
            className="sm-btn w-full py-2.5 font-semibold disabled:opacity-60"
          >
            {loading ? t('auth.loggingIn') : t('auth.logIn')}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-zinc-500">
          {t('auth.noAccount')}{' '}
          <button
            type="button"
            onClick={onSwitchToSignup}
            className="font-medium text-[var(--sm-accent)] hover:underline"
          >
            {t('auth.createOne')}
          </button>
        </div>
      </div>
    </div>
  )
}
