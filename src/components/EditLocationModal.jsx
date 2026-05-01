import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import StoryBlocksEditor from './StoryBlocksEditor'
import {
  editorBlocksFromStory,
  firstImageUrlFromBlocks,
  formatStoryForSave,
  getStoryForLanguage,
  setStoryForLanguage,
  storyHasSaveableContent,
  storyUsesBlockFormat,
} from '../lib/storyBlocks'
import { useI18n } from '../i18n/useI18n.js'
import WhereToGoNext from './WhereToGoNext.jsx'

function tryParseV2Wrapper(raw) {
  if (raw && typeof raw === 'object') {
    if (raw.storymap === true && raw.v === 2 && raw.translations && typeof raw.translations === 'object') return raw
    return null
  }
  const s = String(raw ?? '').trim()
  if (!s || !s.startsWith('{') || !s.includes('"storymap"')) return null
  try {
    const o = JSON.parse(s)
    if (o?.storymap === true && o.v === 2 && o.translations && typeof o.translations === 'object') return o
  } catch {
    // ignore
  }
  return null
}

function sharedImageUrlsFromStory(raw, storyUsesBlockFormatFn, editorBlocksFromStoryFn) {
  const v2 = tryParseV2Wrapper(raw)
  if (!v2) return []
  const seen = new Set()
  const urls = []
  for (const lang of ['en', 'vi']) {
    const legacy = v2.translations?.[lang]
    if (legacy == null) continue
    // `editorBlocksFromStory` can parse v1 block JSON too.
    const blocks = editorBlocksFromStoryFn(legacy)
    for (const b of blocks ?? []) {
      if (b?.type !== 'image') continue
      const u = String(b?.url ?? '').trim()
      if (!u || seen.has(u)) continue
      seen.add(u)
      urls.push(u)
    }
  }
  return urls
}

function ensureSharedImages(blocksByLang, urls) {
  if (!urls?.length) return blocksByLang
  const next = { ...blocksByLang }
  for (const lang of ['en', 'vi']) {
    const cur = Array.isArray(next[lang]) ? next[lang] : []
    const existing = new Set(cur.filter((b) => b?.type === 'image').map((b) => String(b?.url ?? '').trim()).filter(Boolean))
    const add = urls.filter((u) => !existing.has(u)).map((u) => ({ id: crypto.randomUUID(), type: 'image', url: u }))
    if (add.length) next[lang] = [...cur, ...add]
  }
  return next
}

export default function EditLocationModal({
  location,
  onClose,
  onSaved,
  tagLocations = [],
  onTaggedLocationClick,
  nearbyCandidates = [],
  onNearbyPick,
  storyLanguage = 'en',
  onStoryLanguageChange,
}) {
  const { t } = useI18n()
  const [name, setName] = useState(location?.name ?? '')
  const [openingHours, setOpeningHours] = useState(location?.opening_hours ?? '')
  const [blocksByLang, setBlocksByLang] = useState(() => {
    const enLegacy = getStoryForLanguage(location?.story ?? '', 'en')
    const viLegacy = getStoryForLanguage(location?.story ?? '', 'vi')
    const base = {
      en: editorBlocksFromStory(enLegacy ?? ''),
      vi: editorBlocksFromStory(viLegacy ?? ''),
    }
    const sharedUrls = sharedImageUrlsFromStory(location?.story ?? '', storyUsesBlockFormat, editorBlocksFromStory)
    return ensureSharedImages(base, sharedUrls)
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const blocks = blocksByLang[storyLanguage] ?? []

  function setBlocksForCurrentLang(updater) {
    setBlocksByLang((prev) => {
      const cur = prev[storyLanguage] ?? []
      const next = typeof updater === 'function' ? updater(cur) : updater

      // Mirror newly added image blocks into the other language so photos are visible
      // regardless of the EN/VI story toggle.
      const otherLang = storyLanguage === 'en' ? 'vi' : 'en'
      const other = prev[otherLang] ?? []

      let nextState = { ...prev, [storyLanguage]: next }

      if (Array.isArray(next) && Array.isArray(cur) && next.length === cur.length + 1) {
        const last = next[next.length - 1]
        const lastUrl = String(last?.url ?? '').trim()
        const isNewImage = last?.type === 'image' && !!lastUrl
        if (isNewImage) {
          const alreadyInOther = other.some((b) => b?.type === 'image' && String(b?.url ?? '').trim() === lastUrl)
          if (!alreadyInOther) {
            nextState = {
              ...nextState,
              [otherLang]: [...other, last],
            }
          }
        }
      }

      // Mirror deleted image blocks into the other language too (photos are treated as shared).
      if (Array.isArray(next) && Array.isArray(cur) && next.length < cur.length) {
        const curImg = new Set(
          cur
            .filter((b) => b?.type === 'image')
            .map((b) => String(b?.url ?? '').trim())
            .filter(Boolean),
        )
        const nextImg = new Set(
          next
            .filter((b) => b?.type === 'image')
            .map((b) => String(b?.url ?? '').trim())
            .filter(Boolean),
        )
        const deleted = []
        for (const u of curImg) {
          if (!nextImg.has(u)) deleted.push(u)
        }
        if (deleted.length) {
          nextState = {
            ...nextState,
            [otherLang]: (other ?? []).filter((b) => {
              if (b?.type !== 'image') return true
              const u = String(b?.url ?? '').trim()
              return !deleted.includes(u)
            }),
          }
        }
      }

      return nextState
    })
  }

  useEffect(() => {
    setName(location?.name ?? '')
    setOpeningHours(location?.opening_hours ?? '')
    const enLegacy = getStoryForLanguage(location?.story ?? '', 'en')
    const viLegacy = getStoryForLanguage(location?.story ?? '', 'vi')
    const base = {
      en: editorBlocksFromStory(enLegacy ?? ''),
      vi: editorBlocksFromStory(viLegacy ?? ''),
    }
    const sharedUrls = sharedImageUrlsFromStory(location?.story ?? '', storyUsesBlockFormat, editorBlocksFromStory)
    setBlocksByLang(ensureSharedImages(base, sharedUrls))
    setError('')
  }, [location?.id])

  const canSubmit = useMemo(() => {
    const hasAny = storyHasSaveableContent(blocksByLang.en) || storyHasSaveableContent(blocksByLang.vi)
    return name.trim() && hasAny
  }, [name, blocksByLang.en, blocksByLang.vi])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()
      if (userError) throw userError
      if (!user) throw new Error('Not authenticated')

      const storySaveEn = formatStoryForSave(blocksByLang.en ?? [])
      const storySaveVi = formatStoryForSave(blocksByLang.vi ?? [])
      const firstEn = firstImageUrlFromBlocks(blocksByLang.en ?? [])
      const firstVi = firstImageUrlFromBlocks(blocksByLang.vi ?? [])
      const first = firstEn ?? firstVi ?? null

      const patch = {
        name: name.trim(),
        story: setStoryForLanguage(location.story ?? '', 'en', storySaveEn),
      }
      patch.story = setStoryForLanguage(patch.story, 'vi', storySaveVi)
      patch.image_url = first
      patch.opening_hours = String(openingHours ?? '').trim() || null

      const { data: updated, error: updateError } = await supabase
        .from('locations')
        .update(patch)
        .eq('id', location.id)
        .select('*')
        .single()
      if (updateError) throw updateError

      onSaved?.(updated)
    } catch (err) {
      setError(err?.message ?? t('form.failedUpdate'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="absolute inset-0 z-[2000]">
      <div className="absolute inset-0 bg-[#f4f4f5]" />

      <div className="relative flex h-full w-full items-start justify-center overflow-auto p-4 sm:p-8">
        <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-zinc-200/80">
          <div className="flex items-start justify-between gap-3 bg-[var(--sm-accent)] px-5 py-3.5 text-white">
            <div className="min-w-0">
              <div className="text-sm font-semibold tracking-tight">{t('form.editLocation')}</div>
              <div className="mt-0.5 text-[11px] text-white/85">
                {location?.latitude?.toFixed?.(5)}, {location?.longitude?.toFixed?.(5)}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-xl bg-white/15 px-3 py-2 text-sm font-medium text-white transition hover:bg-white/25"
            >
              {t('form.close')}
            </button>
          </div>

          <form className="max-h-[min(85vh,720px)] space-y-4 overflow-y-auto p-6" onSubmit={onSubmit}>
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wide text-zinc-400">{t('form.name')}</label>
              <input className="sm-input" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wide text-zinc-400">{t('map.openingHours')}</label>
              <input
                className="sm-input"
                value={openingHours}
                onChange={(e) => setOpeningHours(e.target.value)}
                placeholder="e.g. 08:00–18:00"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400">{t('lang.switch')}</div>
              <div className="inline-flex items-center rounded-full bg-zinc-100 p-0.5 ring-1 ring-zinc-200/80" role="group">
                <button
                  type="button"
                  onMouseDown={(ev) => {
                    ev.preventDefault()
                    ev.stopPropagation()
                  }}
                  onClick={(ev) => {
                    ev.stopPropagation()
                    onStoryLanguageChange?.('en')
                  }}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide transition ${
                    storyLanguage === 'en' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-700'
                  }`}
                  aria-label="English"
                  title="English"
                >
                  EN
                </button>
                <button
                  type="button"
                  onMouseDown={(ev) => {
                    ev.preventDefault()
                    ev.stopPropagation()
                  }}
                  onClick={(ev) => {
                    ev.stopPropagation()
                    onStoryLanguageChange?.('vi')
                  }}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide transition ${
                    storyLanguage === 'vi' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-700'
                  }`}
                  aria-label="Vietnamese"
                  title="Vietnamese"
                >
                  VI
                </button>
              </div>
            </div>

            <StoryBlocksEditor
              blocks={blocks}
              onBlocksChange={setBlocksForCurrentLang}
              tagLocations={tagLocations}
              onTagClick={onTaggedLocationClick}
            />

            <WhereToGoNext
              currentLocation={location}
              candidates={nearbyCandidates}
              onPick={onNearbyPick ?? onTaggedLocationClick}
            />

            {error ? (
              <div className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200/80">{error}</div>
            ) : null}

            <div className="flex gap-2 pt-1">
              <button type="submit" disabled={!canSubmit || loading} className="sm-btn flex-1 py-2.5">
                {loading ? t('form.saving') : t('form.saveChanges')}
              </button>
              <button type="button" onClick={onClose} className="sm-btn-secondary py-2.5">
                {t('form.cancel')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
