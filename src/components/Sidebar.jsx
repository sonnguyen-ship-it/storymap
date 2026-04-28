import { useEffect, useMemo, useRef, useState } from 'react'
import { Heart, LogOut, MapPin, Pencil, Trash2 } from 'lucide-react'

function nominatimUrl(params) {
  const u = new URL('https://nominatim.openstreetmap.org/search')
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, String(v))
  return u.toString()
}

function AddressSearchPanel({ biasCountry = 'vn', onPick }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [results, setResults] = useState([])

  const abortRef = useRef(null)

  const headers = useMemo(
    () => ({
      Accept: 'application/json',
      // Note: browsers may ignore custom User-Agent headers; Nominatim still works for many setups.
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

    const t = window.setTimeout(async () => {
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
      window.clearTimeout(t)
      ac.abort()
    }
  }, [biasCountry, headers, q])

  return (
    <div className="sm-card p-3">
      <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Search</div>

      <div className="mt-2 flex items-center gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          placeholder="Search address (OpenStreetMap)…"
          className="sm-input"
          autoComplete="off"
        />
        {loading ? <div className="pr-2 text-xs text-zinc-500">Searching…</div> : null}
      </div>

      {error ? <div className="mt-2 px-1 text-xs text-red-600">{error}</div> : null}

      {open && results.length ? (
        <div className="mt-2 max-h-56 overflow-auto rounded-xl border border-zinc-200 bg-white">
          {results.map((r) => (
            <button
              key={`${r.osm_type}:${r.osm_id}:${r.place_id}`}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onPick?.(r)
                setOpen(false)
              }}
              className="block w-full border-b border-zinc-100 px-3 py-2 text-left text-sm last:border-b-0 hover:bg-zinc-50"
            >
              <div className="font-medium text-zinc-900">{r.display_name}</div>
              {r.type ? <div className="text-xs text-zinc-500">{r.type}</div> : null}
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-2 px-1 text-[10px] leading-snug text-zinc-500">
        Geocoding by{' '}
        <a className="underline" href="https://nominatim.openstreetmap.org/" target="_blank" rel="noreferrer">
          OpenStreetMap Nominatim
        </a>
        .
      </div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div className="space-y-2">
      <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{title}</div>
      {children}
    </div>
  )
}

function LocationRow({ loc, isSaved, onToggleSave, onClick, canEdit, canDelete, onEdit, onDelete }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick?.()
        }
      }}
      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-3 text-left hover:bg-zinc-50"
    >
      <div className="flex items-start gap-2">
        <MapPin className="mt-0.5 h-4 w-4 text-zinc-500" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-zinc-900">{loc.name}</div>
        </div>
        {canEdit ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onEdit?.(loc)
              }}
              className="rounded-lg p-1 hover:bg-zinc-100"
              aria-label="Edit location"
              title="Edit"
            >
              <Pencil className="h-4 w-4 text-zinc-500" />
            </button>
            {canDelete ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete?.(loc)
                }}
                className="rounded-lg p-1 hover:bg-zinc-100"
                aria-label="Delete location"
                title="Delete"
              >
                <Trash2 className="h-4 w-4 text-zinc-500" />
              </button>
            ) : null}
          </div>
        ) : null}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onToggleSave?.(loc)
          }}
          className="rounded-lg p-1 hover:bg-zinc-100"
          aria-label={isSaved ? 'Unsave location' : 'Save location'}
          title={isSaved ? 'Saved' : 'Save'}
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-rose-500 text-rose-500' : 'text-zinc-500'}`} />
        </button>
      </div>
    </div>
  )
}

export default function Sidebar({
  userEmail,
  ownLocations,
  savedLocations,
  savedLocationIds,
  onSelectLocation,
  onToggleSave,
  onLogout,
  onGeocodePick,
  onEditLocation,
  onDeleteLocation,
}) {
  return (
    <aside className="h-full w-full border-r border-zinc-200 bg-zinc-50">
      <div className="flex h-full flex-col">
        <div className="border-b border-zinc-200 bg-white p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-lg font-semibold text-zinc-900">StoryMap</div>
              <div className="text-xs text-zinc-500">{userEmail}</div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm hover:bg-zinc-50"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
          <div className="mt-3 text-xs text-zinc-500">
            Tip: click on the map to add a new location.
          </div>
        </div>

        <div className="flex-1 space-y-6 overflow-auto p-4">
          <AddressSearchPanel onPick={onGeocodePick} />

          <Section title="Saved locations">
            <div className="space-y-2">
              {savedLocations.length ? (
                savedLocations.map((loc) => (
                  <LocationRow
                    key={`saved-${loc.id}`}
                    loc={loc}
                    isSaved
                    onToggleSave={onToggleSave}
                    onClick={() => onSelectLocation?.(loc)}
                    canEdit
                    canDelete={ownLocations.some((o) => o.id === loc.id)}
                    onEdit={onEditLocation}
                    onDelete={onDeleteLocation}
                  />
                ))
              ) : (
                <div className="sm-card-muted">
                  No saved locations yet. Tap the heart on a marker or list item.
                </div>
              )}
            </div>
          </Section>

          <Section title="My locations">
            <div className="space-y-2">
              {ownLocations.length ? (
                ownLocations.map((loc) => (
                  <LocationRow
                    key={`own-${loc.id}`}
                    loc={loc}
                    isSaved={savedLocationIds.has(loc.id)}
                    onToggleSave={onToggleSave}
                    onClick={() => onSelectLocation?.(loc)}
                    canEdit
                    canDelete
                    onEdit={onEditLocation}
                    onDelete={onDeleteLocation}
                  />
                ))
              ) : (
                <div className="sm-card-muted">
                  You haven’t added any locations. Click the map to add one.
                </div>
              )}
            </div>
          </Section>
        </div>
      </div>
    </aside>
  )
}

