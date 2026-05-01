import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Search } from 'lucide-react'
import { useI18n } from '../i18n/useI18n.js'
import { storyLabels, vibeCanonicalizeLabel } from '../lib/storyBlocks.js'

function nominatimUrl(params) {
  const u = new URL('https://nominatim.openstreetmap.org/search')
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, String(v))
  return u.toString()
}

function normalizeForMatch(s) {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .trim()
}

function PrefixHighlight({ label, query }) {
  const raw = String(label ?? '')
  const q = String(query ?? '').trim()
  if (!q) return <>{raw}</>
  const idx = raw.toLowerCase().indexOf(q.toLowerCase())
  if (idx !== 0) return <>{raw}</>
  return (
    <>
      <span className="rounded bg-blue-100 px-0.5 text-blue-800">{raw.slice(0, q.length)}</span>
      {raw.slice(q.length)}
    </>
  )
}

export default function AddressSearchBar({
  biasCountry = 'vn',
  localLocations = [],
  /** When true, do not show the "Saved locations" name prefix list (labels + Nominatim still work). */
  hideSavedNameMatches = false,
  onPick,
  onPickSavedLocation,
  floating = false,
  onOpenChange,
  prefixSlot,
  closeSignal,
  autoFocus = false,
}) {
  const { t } = useI18n()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [results, setResults] = useState([])

  const rootRef = useRef(null)
  const dropdownRef = useRef(null)
  const anchorRef = useRef(null)
  const [floatingStyle, setFloatingStyle] = useState(null)
  const abortRef = useRef(null)
  const onOpenChangeRef = useRef(onOpenChange)
  onOpenChangeRef.current = onOpenChange
  const query = q.trim()
  const labelPrefix = useMemo(() => {
    const raw = String(query ?? '').trim()
    if (!raw) return ''
    const trimmed = raw.startsWith('#') ? raw.slice(1) : raw
    return normalizeForMatch(trimmed)
  }, [query])
  const labelQuery = useMemo(() => {
    const raw = String(query ?? '').trim()
    if (!raw) return ''
    // Allow searching labels with or without leading '#'
    const trimmed = raw.startsWith('#') ? raw.slice(1) : raw
    return vibeCanonicalizeLabel(trimmed)
  }, [query])

  const savedMatches = useMemo(() => {
    if (hideSavedNameMatches) return []
    const nq = normalizeForMatch(query)
    if (nq.length < 1) return []
    const out = []
    const seen = new Set()
    for (const loc of localLocations) {
      const name = String(loc?.name ?? '').trim()
      if (!name) continue
      const id = String(loc?.id ?? name)
      if (seen.has(id)) continue
      if (normalizeForMatch(name).startsWith(nq)) {
        seen.add(id)
        out.push(loc)
      }
    }
    return out.slice(0, 6)
  }, [hideSavedNameMatches, localLocations, query])

  const labelMatches = useMemo(() => {
    if (!labelQuery) return []
    const out = []
    const seen = new Set()
    for (const loc of localLocations) {
      const id = String(loc?.id ?? loc?.name ?? '')
      if (!id || seen.has(id)) continue
      const labels = storyLabels(loc?.story ?? '', 64)
      if (Array.isArray(labels) && labels.includes(labelQuery)) {
        seen.add(id)
        out.push(loc)
      }
    }
    return out.slice(0, 8)
  }, [labelQuery, localLocations])

  const labelSuggestions = useMemo(() => {
    const p = String(labelPrefix ?? '').trim()
    if (!p) return []
    // Build unique label keys from all local locations.
    const keys = []
    const seen = new Set()
    for (const loc of localLocations) {
      const labels = storyLabels(loc?.story ?? '', 64)
      if (!Array.isArray(labels)) continue
      for (const l of labels) {
        const key = String(l ?? '').trim()
        if (!key) continue
        if (seen.has(key)) continue
        seen.add(key)
        keys.push(key)
      }
    }
    keys.sort((a, b) => a.localeCompare(b))
    return keys.filter((k) => normalizeForMatch(k).startsWith(p)).slice(0, 8)
  }, [labelPrefix, localLocations])

  const headers = useMemo(
    () => ({
      Accept: 'application/json',
      'User-Agent': 'StoryMap/1.0 (contact: you@example.com)',
    }),
    [],
  )

  useEffect(() => {
    const term = q.trim()
    if (term.length < 3) {
      setResults([])
      setError('')
      setLoading(false)
      return
    }

    abortRef.current?.abort()
    const ac = new AbortController()
    abortRef.current = ac

    const debounceTimer = window.setTimeout(async () => {
      setLoading(true)
      setError('')
      try {
        const url = nominatimUrl({
          q: term,
          format: 'jsonv2',
          addressdetails: 1,
          limit: 6,
          countrycodes: biasCountry,
        })

        const res = await fetch(url, { headers, signal: ac.signal })
        if (!res.ok) throw new Error(`Search failed (${res.status})`)
        const json = await res.json()
        setResults(Array.isArray(json) ? json : [])
        setOpen(true)
      } catch (e) {
        if (e?.name === 'AbortError') return
        setResults([])
        setError(e?.message ?? 'Search failed')
      } finally {
        setLoading(false)
      }
    }, 350)

    return () => {
      window.clearTimeout(debounceTimer)
      ac.abort()
    }
  }, [biasCountry, headers, q])

  // Notify only when `open` changes. Parent handlers are often inline (new ref each render);
  // including them in the dependency array caused infinite update loops with `open === true`.
  useEffect(() => {
    onOpenChangeRef.current?.(open)
  }, [open])

  useEffect(() => {
    if (closeSignal == null) return
    setOpen(false)
  }, [closeSignal])

  useEffect(() => {
    if (!open) return
    function onDocPointerDown(e) {
      const root = rootRef.current
      const drop = dropdownRef.current
      if (!root && !drop) return
      const target = e?.target
      if (target && root?.contains?.(target)) return
      if (target && drop?.contains?.(target)) return
      setOpen(false)
    }
    document.addEventListener('mousedown', onDocPointerDown, true)
    document.addEventListener('touchstart', onDocPointerDown, true)
    return () => {
      document.removeEventListener('mousedown', onDocPointerDown, true)
      document.removeEventListener('touchstart', onDocPointerDown, true)
    }
  }, [open])

  useLayoutEffect(() => {
    if (!floating) return
    if (!open) return
    const anchor = anchorRef.current
    if (!anchor || typeof anchor.getBoundingClientRect !== 'function') return

    const calc = () => {
      const r = anchor.getBoundingClientRect()
      const left = Math.max(8, Math.min(r.left, window.innerWidth - 8))
      const width = Math.max(220, Math.min(r.width, window.innerWidth - 16))
      const top = Math.min(r.bottom + 6, window.innerHeight - 16)
      setFloatingStyle({
        position: 'fixed',
        left,
        top,
        width,
        zIndex: 5000,
      })
    }

    calc()
    window.addEventListener('resize', calc)
    // Scroll can happen on the popup container; listen at capture phase.
    window.addEventListener('scroll', calc, true)
    return () => {
      window.removeEventListener('resize', calc)
      window.removeEventListener('scroll', calc, true)
    }
  }, [floating, open])

  const dropdownEl =
    open && (savedMatches.length || labelSuggestions.length || labelMatches.length || results.length) ? (
      <div
        ref={dropdownRef}
        className={`max-h-56 overflow-auto rounded-2xl border border-zinc-200/80 bg-white py-1 shadow-lg ${
          floating ? '' : 'absolute left-0 right-0 top-full z-[70] mt-1'
        }`}
        style={floating ? floatingStyle ?? undefined : undefined}
      >
        {savedMatches.length ? (
          <>
            <div className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-wide text-blue-600">{t('search.savedMatches')}</div>
            {savedMatches.map((loc) => (
              <button
                key={`saved-${loc.id}`}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
                }}
                onClick={() => {
                  onPickSavedLocation?.(loc)
                  setQ(String(loc.name ?? ''))
                  // Wait briefly so the map pin visibly moves first.
                  window.setTimeout(() => setOpen(false), 400)
                }}
                className="block w-full bg-blue-50/70 px-3 py-2 text-left text-sm text-zinc-800 hover:bg-blue-100/70"
              >
                <span className="line-clamp-1 font-medium">
                  <PrefixHighlight label={loc.name} query={query} />
                </span>
              </button>
            ))}
            {results.length ? <div className="mx-3 my-1 h-px bg-zinc-200" /> : null}
          </>
        ) : null}

        {labelSuggestions.length ? (
          <>
            <div className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-wide text-[var(--sm-accent)]">
              {t('search.labelSuggestions')}
            </div>
            {labelSuggestions.map((label) => (
              <button
                key={`label-suggest-${label}`}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setQ(`#${label}`)
                  setOpen(true)
                }}
                className="block w-full px-3 py-2 text-left text-sm text-zinc-800 hover:bg-zinc-50"
              >
                <span className="line-clamp-1 font-medium">
                  <span className="text-zinc-400">#</span>
                  <PrefixHighlight label={label} query={labelPrefix} />
                </span>
              </button>
            ))}
            {labelMatches.length || results.length ? <div className="mx-3 my-1 h-px bg-zinc-200" /> : null}
          </>
        ) : null}

        {labelMatches.length ? (
          <>
            <div className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-wide text-[var(--sm-accent)]">
              {t('search.labelMatches')} <span className="font-mono text-[10px] text-zinc-400">#{labelQuery}</span>
            </div>
            {labelMatches.map((loc) => (
              <button
                key={`label-${loc.id ?? loc.name}`}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onPickSavedLocation?.(loc)
                  setQ(String(loc.name ?? ''))
                  window.setTimeout(() => setOpen(false), 400)
                }}
                className="block w-full px-3 py-2 text-left text-sm text-zinc-800 hover:bg-zinc-50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="line-clamp-1 font-medium">{loc.name}</span>
                  <span className="shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-500 ring-1 ring-zinc-200/70">
                    {t('search.label')}
                  </span>
                </div>
              </button>
            ))}
            {results.length ? <div className="mx-3 my-1 h-px bg-zinc-200" /> : null}
          </>
        ) : null}

        {results.map((r) => (
          <button
            key={`${r.osm_type}:${r.osm_id}:${r.place_id}`}
            type="button"
            onMouseDown={(e) => {
              e.preventDefault()
            }}
            onClick={() => {
              onPick?.(r)
              window.setTimeout(() => setOpen(false), 400)
            }}
            className="block w-full px-3 py-2 text-left text-sm text-zinc-800 hover:bg-zinc-50"
          >
            <span className="line-clamp-2 font-medium">{r.display_name}</span>
            {r.type ? <span className="mt-0.5 block text-xs text-zinc-500">{r.type}</span> : null}
          </button>
        ))}
      </div>
    ) : null

  return (
    <div ref={rootRef} className="relative w-full">
      <div
        ref={anchorRef}
        className="flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-2 shadow-inner ring-1 ring-zinc-200/60 transition focus-within:bg-white focus-within:ring-2 focus-within:ring-[var(--sm-accent)]/35"
      >
        <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden />
        {prefixSlot ? <div className="shrink-0">{prefixSlot}</div> : null}
        <input
          value={q}
          onChange={(e) => {
            const next = e.target.value
            setQ(next)
            if (String(next ?? '').trim()) setOpen(true)
          }}
          onFocus={() => (results.length || savedMatches.length || labelSuggestions.length || labelMatches.length) && setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false)
          }}
          placeholder={t('search.placeholder')}
          className="min-w-0 flex-1 border-0 bg-transparent text-sm text-zinc-800 outline-none placeholder:text-zinc-400"
          autoComplete="off"
          autoFocus={autoFocus}
          aria-label={t('search.ariaLabel')}
        />
        {loading ? <span className="shrink-0 text-xs text-zinc-400">…</span> : null}
      </div>

      {error ? <div className="absolute left-0 right-0 top-full z-[60] mt-1 px-2 text-xs text-red-600">{error}</div> : null}

      {floating ? (dropdownEl ? createPortal(dropdownEl, document.body) : null) : dropdownEl}
    </div>
  )
}
