import { useMemo, useState } from 'react'
import { useI18n } from '../i18n/useI18n.js'
import { supabase, supabaseInitError } from '../lib/supabase'
import LanguageSwitcher from '../components/LanguageSwitcher'

export default function Signup({ onSwitchToLogin, onSignedUp }) {
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const canSubmit = useMemo(() => email.trim() && password.trim(), [email, password])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)
    try {
      if (!supabase) throw new Error(supabaseInitError ?? 'Supabase is not configured')
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      })
      if (signUpError) throw signUpError

      if (!data?.session) {
        setMessage(t('auth.emailConfirm'))
      } else {
        onSignedUp?.()
      }
    } catch (err) {
      setError(err?.message ?? t('auth.signupFailed'))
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
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">{t('auth.createAccountTitle')}</h1>
        <p className="mt-1 text-sm text-zinc-500">{t('auth.signUpSubtitle')}</p>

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
              autoComplete="new-password"
              placeholder={t('auth.passwordPlaceholder')}
              minLength={6}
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
          {message ? (
            <div className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-900 ring-1 ring-emerald-200/80">
              {message}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={!canSubmit || loading || !!supabaseInitError}
            className="sm-btn w-full py-2.5 font-semibold disabled:opacity-60"
          >
            {loading ? t('auth.creating') : t('auth.createAccount')}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-zinc-500">
          {t('auth.alreadyHaveAccount')}{' '}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="font-medium text-[var(--sm-accent)] hover:underline"
          >
            {t('auth.logInLink')}
          </button>
        </div>
      </div>
    </div>
  )
}
