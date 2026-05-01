import { useMemo, useState } from 'react'
import { useMap } from 'react-leaflet'
import { MapPin, Navigation } from 'lucide-react'
import { useI18n } from '../i18n/useI18n.js'
import { getNearbyOtherLocations } from '../lib/nearby.js'
import { storyHasLabel, storyLabels, vibeDisplayLabel } from '../lib/storyBlocks.js'
import AddressSearchBar from './AddressSearchBar.jsx'

function formatDistance(km, t) {
  if (km < 1) return t('map.nearbyMeters', { n: Math.max(1, Math.round(km * 1000)) })
  const rounded = km < 10 ? km.toFixed(1) : String(Math.round(km))
  return t('map.nearbyKm', { n: rounded })
}

/**
 * @param {{ id: unknown, latitude?: number, longitude?: number }} currentLocation
 * @param {object[]} candidates
 * @param {(loc: object) => void} [onPick]
 * @param {string} [className]
 */
export default function WhereToGoNext({
  currentLocation,
  candidates,
  onPick,
  className = '',
  vibeLanguage = 'en',
  savedLocationIds,
  onGeocodePick,
  onRouteChange,
  onSearchOpenChange,
}) {
  const { t } = useI18n()
  const [activeLabel, setActiveLabel] = useState(null)
  const [searchOpen, setSearchOpen] = useState(false)

  const rows = useMemo(() => {
    // Nearby suggestions should use locations already in the app (your + saved),
    // not external search results.
    const base = getNearbyOtherLocations(currentLocation, candidates)
    if (!activeLabel) return base
    return base.filter(({ loc }) => storyHasLabel(loc?.story, activeLabel))
  }, [currentLocation, candidates, activeLabel])

  const labelOptions = useMemo(() => {
    // Only labels that exist in locations in this app.
    const out = []
    const seen = new Set()
    for (const loc of candidates ?? []) {
      const labels = storyLabels(loc?.story ?? '', 32)
      for (const l of labels) {
        if (!l || seen.has(l)) continue
        seen.add(l)
        out.push(l)
      }
    }
    out.sort((a, b) => String(a).localeCompare(String(b)))
    return out.slice(0, 12)
  }, [candidates])

  const lat = Number(currentLocation?.latitude)
  const lon = Number(currentLocation?.longitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null

  function emitRouteTo(dest) {
    const dLat = Number(dest?.latitude ?? dest?.lat)
    const dLng = Number(dest?.longitude ?? dest?.lng ?? dest?.lon)
    if (![dLat, dLng].every(Number.isFinite)) return
    onRouteChange?.({
      origin: { id: currentLocation?.id ?? null, lat, lng: lon, name: currentLocation?.name ?? '' },
      destination: { id: dest?.id ?? null, lat: dLat, lng: dLng, name: dest?.name ?? dest?.display_name ?? '' },
      via: undefined,
      focusVia: undefined,
    })
  }

  return (
    <div className={`border-t border-zinc-100 pt-3 ${className}`}>
      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
        {t('map.whereToGoNext')}
      </div>

      {/* Search box (same as top search) */}
      <div className="mt-2">
        <AddressSearchBar
          localLocations={candidates}
          floating
          onOpenChange={(v) => {
            setSearchOpen(v)
            onSearchOpenChange?.(v)
          }}
          onPick={(r) => {
            onGeocodePick?.(r)
            emitRouteTo({ lat: r?.lat, lon: r?.lon, display_name: r?.display_name })
          }}
          onPickSavedLocation={(loc) => {
            emitRouteTo(loc)
            onPick?.(loc)
          }}
        />
      </div>

      {/* Reserve space so dropdown never overlaps chips */}
      {searchOpen ? <div className="h-60" /> : null}

      {/* Label chips row */}
      <div className="relative z-0 mt-2 flex gap-1.5 overflow-x-auto pb-2 mb-2">
        {labelOptions.map((label) => {
          const selected = activeLabel === label
          return (
            <button
              key={label}
              type="button"
              onClick={() => setActiveLabel(selected ? null : label)}
              className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 transition ${
                selected
                  ? 'bg-[var(--sm-accent)] text-white ring-[var(--sm-accent)]'
                  : 'bg-[var(--sm-accent)]/10 text-[var(--sm-accent)] ring-[var(--sm-accent)]/20 hover:bg-[var(--sm-accent)]/20'
              }`}
            >
              {vibeDisplayLabel(label, vibeLanguage)}
            </button>
          )
        })}
      </div>
      {activeLabel ? (
        <div className="-mt-1 text-xs text-zinc-500">
          {t('map.filteredByVibe', { label: vibeDisplayLabel(activeLabel, vibeLanguage) })}
        </div>
      ) : null}
      {rows.length ? (
        <ul className="mt-3 space-y-1.5">
          {rows.map(({ loc, distanceKm }) => (
            <li key={loc.id}>
              <div className="flex items-stretch gap-2">
                <button
                  type="button"
                  onClick={() => {
                    // Row click: just take user there (no route).
                    onPick?.(loc)
                  }}
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-zinc-50 px-2.5 py-2 text-left text-sm text-zinc-800 ring-1 ring-zinc-200/70 transition hover:bg-white hover:ring-zinc-300/80"
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden />
                  <span className="min-w-0 flex-1 truncate font-medium">{loc.name}</span>
                  <span className="shrink-0 text-xs tabular-nums text-zinc-500">
                    {formatDistance(distanceKm, t)}
                  </span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={(e) => {
                    // Icon click: draw walking route (don’t navigate).
                    e.stopPropagation()
                    emitRouteTo(loc)
                  }}
                  className="flex w-11 shrink-0 items-center justify-center rounded-xl bg-white text-zinc-500 shadow-sm ring-1 ring-zinc-200/70 transition hover:bg-zinc-50 hover:text-zinc-800"
                  aria-label={t('map.directions')}
                  title={t('map.directions')}
                >
                  <Navigation className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-xs leading-relaxed text-zinc-500">{t('map.whereToGoNextEmpty')}</p>
      )}
    </div>
  )
}

/** Same as {@link WhereToGoNext} but closes the host Leaflet popup before navigating. */
export function WhereToGoNextMapPopup({
  currentLocation,
  candidates,
  onSelectLocation,
  vibeLanguage = 'en',
  savedLocationIds,
  onRouteChange,
  onSearchOpenChange,
}) {
  const map = useMap()

  function handleGeocodePick(item) {
    const lat = Number(item?.lat)
    const lon = Number(item?.lon)
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return

    const bb = item?.boundingbox
    if (Array.isArray(bb) && bb.length === 4) {
      const south = Number(bb[0])
      const north = Number(bb[1])
      const west = Number(bb[2])
      const east = Number(bb[3])
      if ([south, north, west, east].every(Number.isFinite)) {
        map.fitBounds(L.latLngBounds(L.latLng(south, west), L.latLng(north, east)), { padding: [24, 24], maxZoom: 16 })
        return
      }
    }
    map.flyTo([lat, lon], Math.max(map.getZoom(), 15), { duration: 0.75 })
  }

  return (
    <WhereToGoNext
      currentLocation={currentLocation}
      candidates={candidates}
      vibeLanguage={vibeLanguage}
      savedLocationIds={savedLocationIds}
      onGeocodePick={handleGeocodePick}
      onRouteChange={onRouteChange}
      onSearchOpenChange={onSearchOpenChange}
      onPick={(loc) => {
        try {
          map.closePopup()
        } catch {
          // ignore
        }
        onSelectLocation?.(loc)
      }}
    />
  )
}
