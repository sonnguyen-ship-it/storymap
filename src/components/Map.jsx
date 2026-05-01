import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { CircleMarker, MapContainer, Marker, Polyline, Popup, TileLayer, Tooltip, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import LocationForm from './LocationForm'
import StoryBlocksView from './StoryBlocksView'
import { firstImageUrlFromBlocks, getStoryForLanguage, parseStory, storyUsesBlockFormat, vibeDisplayLabel } from '../lib/storyBlocks'
import { useI18n } from '../i18n/useI18n.js'
import { WhereToGoNextMapPopup } from './WhereToGoNext.jsx'
import { Copy, Heart, LocateFixed, Minimize2, Navigation, Pencil, Share2, Trash2, X } from 'lucide-react'
import { haversineKm } from '../lib/nearby.js'
/**
 * Leaflet closes popups on map click using `preclick`, then the same gesture still fires a map `click`.
 * That click would otherwise start "add new location". We ignore the first map click after any popup closes,
 * unless the user is canceling the draft add-pin (draft popup open).
 */
function PopupDismissClickGuard({ guardsRef }) {
  const map = useMap()
  useEffect(() => {
    function onPopupClose() {
      if (guardsRef.current.timer) window.clearTimeout(guardsRef.current.timer)
      guardsRef.current.ignoreNext = true
      guardsRef.current.timer = window.setTimeout(() => {
        guardsRef.current.ignoreNext = false
        guardsRef.current.timer = null
      }, 400)
    }
    map.on('popupclose', onPopupClose)
    return () => {
      map.off('popupclose', onPopupClose)
      if (guardsRef.current.timer) window.clearTimeout(guardsRef.current.timer)
    }
  }, [map, guardsRef])
  return null
}

function MapClickHandler({ guardsRef, clickedLatLngRef, onMapClickIntent }) {
  useMapEvents({
    click(e) {
      const addingDraft = clickedLatLngRef.current != null
      if (addingDraft) {
        onMapClickIntent?.({ type: 'cancel-draft' })
        return
      }
      if (guardsRef.current.ignoreNext) {
        guardsRef.current.ignoreNext = false
        if (guardsRef.current.timer) {
          window.clearTimeout(guardsRef.current.timer)
          guardsRef.current.timer = null
        }
        return
      }
      onMapClickIntent?.({ type: 'start-draft', latlng: e.latlng })
    },
  })
  return null
}

function FlyTo({ target, suspend }) {
  const map = useMap()
  useEffect(() => {
    if (!target || suspend) return
    if (target.id === 'geocode') return
    const lat = Number(target?.latitude ?? target?.lat)
    const lng = Number(target?.longitude ?? target?.lng ?? target?.lon)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return
    map.flyTo([lat, lng], Math.max(map.getZoom(), 14), { duration: 0.6 })
  }, [map, target, suspend])
  return null
}

function FitToVibe({ activeVibe, locations, highlightedVibeLocationIds, suspend }) {
  const map = useMap()
  useEffect(() => {
    if (suspend) return
    const key = String(activeVibe ?? '').trim()
    if (!key) return
    const ids = highlightedVibeLocationIds
    if (!ids || typeof ids.size !== 'number' || ids.size < 1) return

    const points = []
    for (const loc of locations ?? []) {
      if (!ids.has?.(loc?.id)) continue
      const lat = Number(loc?.latitude)
      const lng = Number(loc?.longitude)
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue
      points.push([lat, lng])
    }
    if (!points.length) return

    let cancelled = false
    const doFit = () => {
      if (cancelled) return
      try {
        // Popups/overlays can change container size; make Leaflet recalc before fit.
        map.invalidateSize?.()
        if (points.length === 1) {
          const [lat, lng] = points[0]
          map.flyTo([lat, lng], Math.max(map.getZoom(), 14), { duration: 0.6 })
          return
        }
        const bounds = L.latLngBounds(points.map(([lat, lng]) => L.latLng(lat, lng)))
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15, animate: true, duration: 0.7 })
      } catch {
        // ignore fit failures
      }
    }

    // Run after paint to avoid being overridden by other map ops.
    const raf1 = requestAnimationFrame(() => requestAnimationFrame(doFit))
    const fallback = window.setTimeout(doFit, 450)
    return () => {
      cancelled = true
      cancelAnimationFrame(raf1)
      window.clearTimeout(fallback)
    }
  }, [activeVibe, highlightedVibeLocationIds, locations, map, suspend])
  return null
}

function FitToRoute({ route, routeLine, suspend }) {
  const map = useMap()
  const lastKeyRef = useRef('')
  const fittedRef = useRef(false)
  useEffect(() => {
    if (suspend) return
    if (!route) return
    const oLat = Number(route?.origin?.lat)
    const oLng = Number(route?.origin?.lng)
    const dLat = Number(route?.destination?.lat)
    const dLng = Number(route?.destination?.lng)
    const vLat = Number(route?.via?.lat)
    const vLng = Number(route?.via?.lng)
    const hasVia = [vLat, vLng].every(Number.isFinite)
    const key = hasVia ? `${oLat},${oLng}|${vLat},${vLng}|${dLat},${dLng}` : `${oLat},${oLng}|${dLat},${dLng}`
    if (key !== lastKeyRef.current) {
      lastKeyRef.current = key
      fittedRef.current = false
    }
    if (fittedRef.current) return

    const line = Array.isArray(routeLine) && routeLine.length ? routeLine : null
    const endpointPts = hasVia
      ? [
          [oLat, oLng],
          [vLat, vLng],
          [dLat, dLng],
        ]
      : [
          [oLat, oLng],
          [dLat, dLng],
        ]

    const fit = (pts) => {
      try {
        map.invalidateSize?.()
        const ok = Array.isArray(pts) && pts.length && pts.every(([a, b]) => Number.isFinite(a) && Number.isFinite(b))
        if (!ok) return
        const bounds = L.latLngBounds(pts.map(([lat, lng]) => L.latLng(lat, lng)))
        map.fitBounds(bounds, { padding: [48, 48], maxZoom: 16, animate: true, duration: 0.7 })
        fittedRef.current = true
      } catch {
        // ignore
      }
    }

    // Prefer fitting to the routed polyline to avoid a second "jiggle" when it arrives.
    if (line) {
      fit(line)
      return
    }

    // If the polyline hasn't arrived yet, wait briefly; if it still doesn't, fit endpoints once.
    const t = window.setTimeout(() => {
      if (fittedRef.current) return
      fit(endpointPts)
    }, 450)
    return () => window.clearTimeout(t)
  }, [map, route, routeLine, suspend])
  return null
}

function MapReady({ onMapReady }) {
  const map = useMap()
  useEffect(() => {
    onMapReady?.(map)
    return () => onMapReady?.(null)
  }, [map, onMapReady])
  return null
}

/** After selection (e.g. story link), open that marker’s popup once the map finishes moving. */
function OpenPopupForSelection({ selectedLocation, suspend, markerRefs, route }) {
  const map = useMap()

  useEffect(() => {
    if (suspend) return
    const id = selectedLocation?.id
    if (!id || id === 'geocode') return

    // While a route is active, route mode keeps endpoint popups closed/minimized; auto-opening
    // here fights `closePopup` and can thrash Leaflet (e.g. _adjustPan on a torn-down overlay).
    if (route) {
      const oid = route?.origin?.id ?? null
      const did = route?.destination?.id ?? null
      if (oid != null && String(oid) === String(id)) return
      if (did != null && String(did) === String(id)) return
    }

    const marker = markerRefs.current[id]
    if (!marker || typeof marker.openPopup !== 'function') return

    const open = () => {
      try {
        marker.openPopup()
      } catch {
        // ignore
      }
    }

    // Open ASAP (same place / no move), again after fly, and on a timer if moveend never fires.
    requestAnimationFrame(() => requestAnimationFrame(open))
    map.once('moveend', open)
    const fallback = window.setTimeout(open, 750)
    return () => {
      map.off('moveend', open)
      window.clearTimeout(fallback)
    }
  }, [map, markerRefs, route, selectedLocation?.id, suspend])

  return null
}

function makeDataIcon(svg, size, anchor, popupAnchor) {
  return L.icon({
    iconUrl: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    iconSize: size,
    iconAnchor: anchor,
    popupAnchor,
  })
}

function bearingDeg(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180
  const toDeg = (r) => (r * 180) / Math.PI
  const φ1 = toRad(lat1)
  const φ2 = toRad(lat2)
  const Δλ = toRad(lng2 - lng1)
  const y = Math.sin(Δλ) * Math.cos(φ2)
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ)
  const θ = Math.atan2(y, x)
  return (toDeg(θ) + 360) % 360
}

function PopupHeader({ title, onMinimize }) {
  const map = useMap()
  return (
    <div className="flex items-start justify-between gap-3 bg-[var(--sm-accent)] px-4 py-3 text-white">
      <div className="truncate text-base font-semibold tracking-tight">{title}</div>
      <div className="flex shrink-0 items-center gap-2">
        {onMinimize ? (
          <button
            type="button"
            onClick={() => {
              try {
                map.closePopup()
              } catch {
                // ignore
              }
              onMinimize?.()
            }}
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 text-white transition hover:bg-white/25"
            aria-label="Minimize"
            title="Minimize"
          >
            <Minimize2 className="h-4 w-4" />
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => {
            try {
              map.closePopup()
            } catch {
              // ignore
            }
          }}
          className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 text-white transition hover:bg-white/25"
          aria-label="Close"
          title="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

async function copyText(text) {
  const s = String(text ?? '').trim()
  if (!s) return false
  try {
    await navigator.clipboard.writeText(s)
    return true
  } catch {
    // Fallback for older browsers / denied clipboard permissions.
    try {
      const ta = document.createElement('textarea')
      ta.value = s
      ta.setAttribute('readonly', 'true')
      ta.style.position = 'absolute'
      ta.style.left = '-9999px'
      document.body.appendChild(ta)
      ta.select()
      // Some mobile browsers copy successfully but still return false.
      // Treat "no exception" as success to avoid misleading UX.
      document.execCommand('copy')
      document.body.removeChild(ta)
      return true
    } catch {
      return false
    }
  }
}

function buildLocationShareUrl(locId) {
  try {
    const u = new URL(window.location.href)
    u.pathname = '/map'
    u.searchParams.set('loc', String(locId ?? ''))
    return u.toString()
  } catch {
    const base = `${window.location.origin}/map`
    return `${base}?loc=${encodeURIComponent(String(locId ?? ''))}`
  }
}

function LocationAddressSection({ latitude, longitude, locale, t, editable = false }) {
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const lat = Number(latitude)
    const lng = Number(longitude)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      setAddress('')
      setError('')
      return
    }

    const ac = new AbortController()
    setLoading(true)
    setError('')

    const lang = locale === 'vi' ? 'vi' : 'en'
    const url = new URL('https://nominatim.openstreetmap.org/reverse')
    url.searchParams.set('format', 'jsonv2')
    url.searchParams.set('lat', String(lat))
    url.searchParams.set('lon', String(lng))
    url.searchParams.set('zoom', '18')
    url.searchParams.set('addressdetails', '1')
    url.searchParams.set('accept-language', lang)

    fetch(url.toString(), {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'StoryMap/1.0 (contact: you@example.com)',
      },
      signal: ac.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`Reverse failed (${res.status})`)
        const json = await res.json()
        const disp = json?.display_name ?? json?.name ?? ''
        setAddress(String(disp ?? ''))
      })
      .catch((e) => {
        if (e?.name === 'AbortError') return
        setError(e?.message ?? t('map.locationUnavailable'))
      })
      .finally(() => setLoading(false))

    return () => ac.abort()
  }, [latitude, longitude, locale, t, version])

  return (
    <div className="rounded-xl bg-zinc-50/70 p-3 ring-1 ring-zinc-200/70">
      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400">{t('map.exactAddress')}</div>
      <div className="mt-1 flex items-center gap-2">
        <input
          value={address}
          readOnly={!editable}
          onChange={
            editable
              ? (e) => {
                  setAddress(e.target.value)
                }
              : undefined
          }
          className={`min-w-0 flex-1 rounded-lg border border-zinc-200 px-2.5 py-2 text-sm text-zinc-800 outline-none ${
            editable ? 'bg-white/90 focus:border-[var(--sm-accent)] focus:ring-1 focus:ring-[var(--sm-accent)]/30' : 'bg-zinc-100/70'
          }`}
          placeholder={loading ? t('map.retrievingAddress') : error ? t('map.addressUnavailable') : t('map.addressPlaceholder')}
          aria-label={t('map.exactAddress')}
          translate="no"
          tabIndex={editable ? 0 : -1}
        />
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={async (e) => {
            e.stopPropagation()
            const ok = await copyText(address)
            if (!ok) setError(t('map.copyFailed'))
          }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500 shadow-sm ring-1 ring-zinc-200/70 transition hover:bg-zinc-200/80 hover:text-zinc-800"
          aria-label={t('map.copyAddress')}
          title={t('map.copyAddress')}
        >
          <Copy className="h-4 w-4" />
        </button>
      </div>
      {error ? <div className="mt-1 text-xs text-red-600">{error}</div> : null}
      {loading ? <div className="mt-1 text-xs text-zinc-500">{t('map.retrievingAddress')}</div> : null}
    </div>
  )
}

function OpeningHoursRow({ value, t }) {
  const v = String(value ?? '').trim()
  return (
    <div className="rounded-xl bg-white/80 p-3 ring-1 ring-zinc-200/70">
      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400">{t('map.openingHours')}</div>
      <div className="mt-1 text-sm text-zinc-800">{v || <span className="text-zinc-500">{t('map.openingHoursEmpty')}</span>}</div>
    </div>
  )
}

export default function Map({
  locations = [],
  searchMarker,
  highlightedLocationIds,
  highlightedListName,
  onClearHighlightedList,
  activeVibe,
  highlightedVibeLocationIds,
  onVibeToggle,
  onClearVibe,
  route: routeProp,
  onRouteChange,
  onWhereToGoSearchOpenChange,
  storyLanguage = 'en',
  onStoryLanguageChange,
  editingLocationId,
  selectedLocation,
  mapInstance,
  onSelectLocation,
  onClearSearchMarker,
  onLocationCreated,
  onMapReady,
  linkTargets,
  tagLocations,
  savedLocationIds,
  ownedLocationIds,
  onToggleSave,
  onEditLocation,
  onDeleteLocation,
}) {
  const { t, locale } = useI18n()
  const hanoi = useMemo(() => ({ lat: 21.0278, lng: 105.8342 }), [])
  const [clickedLatLng, setClickedLatLng] = useState(null)
  const [userLocation, setUserLocation] = useState(null)
  const [trackingError, setTrackingError] = useState('')
  const [isLocating, setIsLocating] = useState(false)
  const [localRoute, setLocalRoute] = useState(null)
  const [routeLine, setRouteLine] = useState(null) // [[lat,lng], ...]
  const [minimizedLocationIds, setMinimizedLocationIds] = useState(() => new Set())
  const routeFetchRef = useRef(null)
  const markerRefs = useRef({})
  const clickedLatLngRef = useRef(null)
  const mapClickGuardsRef = useRef({ ignoreNext: false, timer: null })
  const mapInstanceRef = useRef(null)
  const watchIdRef = useRef(null)
  /** When set, the next successful GPS fix applies a walking route from that fix to this location. */
  const pendingWalkRouteTargetRef = useRef(null)
  // When locating, we "fly" once on the first successful fix, then stop auto-flying
  // so users can pan/zoom freely.
  const shouldFlyToUserRef = useRef(false)

  // Minimized labels are meant to represent a "collapsed" current popup.
  // If the user selects a different location, clear minimized labels from the previous one.
  useEffect(() => {
    if (route) return
    const id = selectedLocation?.id
    if (!id) return
    setMinimizedLocationIds((prev) => (prev?.size ? new Set() : prev))
  }, [selectedLocation?.id])

  useLayoutEffect(() => {
    clickedLatLngRef.current = clickedLatLng
  }, [clickedLatLng])

  useEffect(() => {
    mapInstanceRef.current = mapInstance ?? null
  }, [mapInstance])

  const route = routeProp ?? localRoute
  const setRoute = onRouteChange ?? setLocalRoute

  useEffect(() => {
    if (!route) pendingWalkRouteTargetRef.current = null
  }, [route])

  const routeOriginId = route?.origin?.id ?? null
  const routeDestId = route?.destination?.id ?? null
  const routeViaId = route?.via?.id ?? null

  const routeGeometryKey = useMemo(() => {
    if (!route) return ''
    const oLat = Number(route?.origin?.lat)
    const oLng = Number(route?.origin?.lng)
    const dLat = Number(route?.destination?.lat)
    const dLng = Number(route?.destination?.lng)
    const vLat = Number(route?.via?.lat)
    const vLng = Number(route?.via?.lng)
    const viaPart = [vLat, vLng].every(Number.isFinite) ? `${vLat},${vLng}` : ''
    if (![oLat, oLng, dLat, dLng].every(Number.isFinite)) return ''
    return `${oLat},${oLng}|${viaPart}|${dLat},${dLng}`
  }, [
    route,
    route?.origin?.lat,
    route?.origin?.lng,
    route?.via?.lat,
    route?.via?.lng,
    route?.destination?.lat,
    route?.destination?.lng,
  ])

  // Keep OSRM origin aligned with live GPS when the route started from "my location" (origin.id == null).
  const LIVE_ROUTE_ORIGIN_MIN_MOVE_M = 12
  useEffect(() => {
    if (!route || !userLocation) return
    if (routeOriginId != null) return

    const uLat = Number(userLocation.latitude)
    const uLng = Number(userLocation.longitude)
    const oLat = Number(route?.origin?.lat)
    const oLng = Number(route?.origin?.lng)
    if (![uLat, uLng, oLat, oLng].every(Number.isFinite)) return

    const moveM = haversineKm(uLat, uLng, oLat, oLng) * 1000
    if (moveM < LIVE_ROUTE_ORIGIN_MIN_MOVE_M) return

    setRoute((prev) => {
      if (!prev || typeof prev !== 'object') return prev
      if (prev.origin?.id != null) return prev
      const pLat = Number(prev.origin?.lat)
      const pLng = Number(prev.origin?.lng)
      if (![pLat, pLng].every(Number.isFinite)) return prev
      if (haversineKm(uLat, uLng, pLat, pLng) * 1000 < LIVE_ROUTE_ORIGIN_MIN_MOVE_M) return prev
      return {
        ...prev,
        origin: {
          ...prev.origin,
          lat: uLat,
          lng: uLng,
          name: String(prev.origin?.name ?? '').trim() || t('map.myLocation'),
        },
      }
    })
  }, [
    route,
    routeOriginId,
    userLocation?.latitude,
    userLocation?.longitude,
    setRoute,
    t,
  ])

  // When a walking route is active, show minimized labels for endpoints (and via when settled).
  // Skip global closePopup while `focusVia` so the newly picked stop can keep its popup open.
  useEffect(() => {
    if (!route) {
      setMinimizedLocationIds((prev) => (prev?.size ? new Set() : prev))
      return
    }
    const focusVia = route?.focusVia === true
    setMinimizedLocationIds(() => {
      const next = new Set()
      if (routeOriginId != null) next.add(routeOriginId)
      if (routeDestId != null) next.add(routeDestId)
      if (routeViaId != null && !focusVia) next.add(routeViaId)
      return next
    })
    if (!route?.focusVia) {
      try {
        mapInstanceRef.current?.closePopup?.()
      } catch {
        // ignore
      }
    }
  }, [route, routeOriginId, routeDestId, routeViaId])

  // Intentionally disable the "walking icon" origin marker.
  // In route mode the origin should keep the original grey pin.
  const routeOriginWalkingIcon = null

  useEffect(() => {
    const r = route
    if (!r) {
      setRouteLine(null)
      routeFetchRef.current?.abort?.()
      routeFetchRef.current = null
      return
    }

    const oLat = Number(r?.origin?.lat)
    const oLng = Number(r?.origin?.lng)
    const dLat = Number(r?.destination?.lat)
    const dLng = Number(r?.destination?.lng)
    const vLat = Number(r?.via?.lat)
    const vLng = Number(r?.via?.lng)
    const hasVia = [vLat, vLng].every(Number.isFinite)

    if (![oLat, oLng, dLat, dLng].every(Number.isFinite)) {
      setRouteLine(null)
      return
    }

    routeFetchRef.current?.abort?.()
    const ac = new AbortController()
    routeFetchRef.current = ac

    const parseLine = (json) => {
      const coords = json?.routes?.[0]?.geometry?.coordinates
      if (!Array.isArray(coords) || !coords.length) throw new Error('No route geometry')
      const line = coords
        .map((c) => [Number(c?.[1]), Number(c?.[0])])
        .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng))
      if (!line.length) throw new Error('No valid route points')
      return line
    }

    const fetchLeg = (aLat, aLng, bLat, bLng) => {
      const url = `https://router.project-osrm.org/route/v1/foot/${aLng},${aLat};${bLng},${bLat}?overview=full&geometries=geojson`
      return fetch(url, { signal: ac.signal }).then(async (res) => {
        if (!res.ok) throw new Error(`Route failed (${res.status})`)
        const json = await res.json()
        return parseLine(json)
      })
    }

    ;(async () => {
      try {
        if (!hasVia) {
          const line = await fetchLeg(oLat, oLng, dLat, dLng)
          setRouteLine(line)
          return
        }
        const line1 = await fetchLeg(oLat, oLng, vLat, vLng)
        const line2 = await fetchLeg(vLat, vLng, dLat, dLng)
        const merged =
          line1.length && line2.length ? [...line1, ...line2.slice(1)] : line1.length ? line1 : line2
        setRouteLine(merged)
      } catch (e) {
        if (e?.name === 'AbortError') return
        if (!hasVia) {
          setRouteLine([
            [oLat, oLng],
            [dLat, dLng],
          ])
        } else {
          setRouteLine([
            [oLat, oLng],
            [vLat, vLng],
            [dLat, dLng],
          ])
        }
      }
    })()

    return () => ac.abort()
  }, [routeGeometryKey])


  const pinInactive = useMemo(
    () =>
      makeDataIcon(
        `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36" aria-hidden="true"><path fill="#a1a1aa" stroke="#fff" stroke-width="1" d="M14 1.5C8.2 1.5 3.5 6.2 3.5 12c0 7.2 10.5 22.5 10.5 22.5S24.5 19.2 24.5 12C24.5 6.2 19.8 1.5 14 1.5z"/><circle cx="14" cy="12" r="3.5" fill="#fafafa"/></svg>`,
        [28, 36],
        [14, 34],
        [0, -30],
      ),
    [],
  )

  const pinActive = useMemo(
    () =>
      makeDataIcon(
        `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40" aria-hidden="true"><path fill="#2563eb" stroke="#fff" stroke-width="1.5" d="M16 2c-6 0-11 4.9-11 11 0 7.8 11 25 11 25s11-17.2 11-25c0-6.1-5-11-11-11z"/><circle cx="16" cy="12.5" r="4.2" fill="#fff"/></svg>`,
        [32, 40],
        [16, 38],
        [0, -34],
      ),
    [],
  )

  const pinHighlighted = useMemo(
    () =>
      makeDataIcon(
        `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="38" viewBox="0 0 30 38" aria-hidden="true"><path fill="#8B5E3C" stroke="#fff" stroke-width="1.5" d="M15 2c-5.8 0-10.5 4.7-10.5 10.5 0 7.5 10.5 23.5 10.5 23.5s10.5-16 10.5-23.5C25.5 6.7 20.8 2 15 2z"/><circle cx="15" cy="12.5" r="4" fill="#fff"/></svg>`,
        [30, 38],
        [15, 36],
        [0, -32],
      ),
    [],
  )

  const pinVibe = useMemo(
    () =>
      makeDataIcon(
        `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="38" viewBox="0 0 30 38" aria-hidden="true"><path fill="#7c3aed" stroke="#fff" stroke-width="1.5" d="M15 2c-5.8 0-10.5 4.7-10.5 10.5 0 7.5 10.5 23.5 10.5 23.5s10.5-16 10.5-23.5C25.5 6.7 20.8 2 15 2z"/><circle cx="15" cy="12.5" r="4" fill="#fff"/></svg>`,
        [30, 38],
        [15, 36],
        [0, -32],
      ),
    [],
  )

  const pinVibeOrange = useMemo(
    () =>
      makeDataIcon(
        `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="38" viewBox="0 0 30 38" aria-hidden="true"><path fill="#f97316" stroke="#fff" stroke-width="1.5" d="M15 2c-5.8 0-10.5 4.7-10.5 10.5 0 7.5 10.5 23.5 10.5 23.5s10.5-16 10.5-23.5C25.5 6.7 20.8 2 15 2z"/><circle cx="15" cy="12.5" r="4" fill="#fff"/></svg>`,
        [30, 38],
        [15, 36],
        [0, -32],
      ),
    [],
  )

  const pinUser = useMemo(
    () =>
      makeDataIcon(
        `<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11" fill="#10b981" stroke="#fff" stroke-width="2"/><circle cx="13" cy="13" r="4" fill="#fff"/></svg>`,
        [26, 26],
        [13, 13],
        [0, -12],
      ),
    [],
  )

  useEffect(() => {
    return () => {
      if (watchIdRef.current != null && navigator?.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current)
      }
    }
  }, [])

  function tryFlushPendingWalkRoute(lat, lng) {
    const target = pendingWalkRouteTargetRef.current
    if (!target) return
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return
    const dLat = Number(target?.latitude)
    const dLng = Number(target?.longitude)
    if (![dLat, dLng].every(Number.isFinite)) return
    pendingWalkRouteTargetRef.current = null
    setRoute({
      origin: { id: null, lat, lng, name: t('map.myLocation') },
      destination: { id: target?.id ?? null, lat: dLat, lng: dLng, name: String(target?.name ?? '') },
      via: undefined,
      focusVia: undefined,
    })
  }

  function startLocationTracking() {
    if (!navigator?.geolocation) {
      setTrackingError(t('map.locationUnavailable'))
      pendingWalkRouteTargetRef.current = null
      return
    }
    setIsLocating(true)
    setTrackingError('')
    if (watchIdRef.current != null) {
      navigator.geolocation.clearWatch(watchIdRef.current)
      watchIdRef.current = null
    }
    shouldFlyToUserRef.current = true

    const applyAndFly = (lat, lng) => {
      const map = mapInstanceRef.current
      const ok = Number.isFinite(lat) && Number.isFinite(lng)
      if (!ok) return
      const next = { latitude: lat, longitude: lng }
      setUserLocation(next)
      tryFlushPendingWalkRoute(lat, lng)
      if (shouldFlyToUserRef.current && map?.flyTo && typeof map.getZoom === 'function') {
        shouldFlyToUserRef.current = false
        try {
          map.flyTo([lat, lng], Math.max(map.getZoom(), 15), { duration: 0.6 })
        } catch {
          // ignore fly failures (e.g. map not ready)
        }
      }
      setIsLocating(false)
    }

    // Fast first fix so user is moved immediately.
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos?.coords?.latitude)
        const lng = Number(pos?.coords?.longitude)
        applyAndFly(lat, lng)
      },
      () => {
        // Keep going with watchPosition for eventual fix.
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 5000 },
    )

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const lat = Number(pos?.coords?.latitude)
        const lng = Number(pos?.coords?.longitude)
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return
        applyAndFly(lat, lng)
      },
      () => {
        setIsLocating(false)
        setTrackingError(t('map.locationUnavailable'))
        pendingWalkRouteTargetRef.current = null
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 10000 },
    )
  }

  /** Directions: request GPS (or refresh watch), then build A→B walk once a fix arrives. */
  function startWalkingRouteFromMyLocationTo(loc) {
    const dLat = Number(loc?.latitude)
    const dLng = Number(loc?.longitude)
    if (![dLat, dLng].every(Number.isFinite)) return
    if (!navigator?.geolocation) {
      window.alert(t('map.locationUnavailable'))
      return
    }
    pendingWalkRouteTargetRef.current = loc
    startLocationTracking()
  }

  return (
    <div className="storymap-map-root relative h-full w-full min-h-0 bg-zinc-200">
      {highlightedListName ? (
        <div className="pointer-events-none absolute bottom-4 left-1/2 z-[850] flex -translate-x-1/2 items-center gap-2">
          <div className="pointer-events-auto inline-flex max-w-[80vw] items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-medium text-zinc-800 shadow-lg ring-1 ring-zinc-200/90">
            <span className="min-w-0 truncate">{highlightedListName}</span>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.stopPropagation()
                onClearHighlightedList?.()
              }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 transition hover:bg-zinc-200 hover:text-zinc-700"
              aria-label={t('map.clearListHighlight')}
              title={t('map.clearListHighlight')}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}

      {activeVibe ? (
        <div className="pointer-events-none absolute bottom-4 left-1/2 z-[851] flex -translate-x-1/2 items-center gap-2">
          <div className="pointer-events-auto inline-flex max-w-[80vw] items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-medium text-zinc-800 shadow-lg ring-1 ring-zinc-200/90">
            <span className="min-w-0 truncate">{t('map.filteredByVibe', { label: vibeDisplayLabel(activeVibe, storyLanguage) })}</span>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.stopPropagation()
                onClearVibe?.()
              }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 transition hover:bg-zinc-200 hover:text-zinc-700"
              aria-label={t('map.clearVibeFilter')}
              title={t('map.clearVibeFilter')}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}

      <div className="pointer-events-none absolute bottom-4 right-4 z-[800] flex flex-col items-end gap-2">
        {trackingError ? (
          <div className="rounded-xl bg-white/95 px-3 py-1.5 text-xs text-red-600 shadow ring-1 ring-red-200">{trackingError}</div>
        ) : null}
        <button
          type="button"
          onClick={startLocationTracking}
          className="pointer-events-auto inline-flex h-10 items-center gap-1.5 rounded-xl bg-white px-3 text-xs font-medium text-zinc-700 shadow-lg ring-1 ring-zinc-200/90 transition hover:bg-zinc-50"
          aria-label={t('map.locateMe')}
          title={t('map.locateMe')}
        >
          <LocateFixed className={`h-4 w-4 ${isLocating ? 'animate-pulse text-[var(--sm-accent)]' : 'text-zinc-500'}`} />
          <span>{isLocating ? t('map.locating') : t('map.locateMe')}</span>
        </button>
      </div>
      <MapContainer
        center={[hanoi.lat, hanoi.lng]}
        zoom={13}
        className="h-full w-full min-h-0"
        preferCanvas
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />

        <MapReady onMapReady={onMapReady} />

        <PopupDismissClickGuard guardsRef={mapClickGuardsRef} />

        <MapClickHandler
          guardsRef={mapClickGuardsRef}
          clickedLatLngRef={clickedLatLngRef}
          onMapClickIntent={({ type, latlng }) => {
            if (type === 'cancel-draft') {
              setClickedLatLng(null)
              return
            }
            if (type === 'start-draft' && latlng) {
              setClickedLatLng(latlng)
              onClearSearchMarker?.()
              onSelectLocation?.(null)
            }
          }}
        />

        {/* While adding a new pin, do not fly the map (e.g. slash-tag chip sets selection) or the draft pin looks "gone". */}
        <FlyTo target={selectedLocation} suspend={!!clickedLatLng} />
        <FitToVibe
          activeVibe={activeVibe}
          locations={locations}
          highlightedVibeLocationIds={highlightedVibeLocationIds}
          suspend={!!clickedLatLng}
        />
        <FitToRoute route={route} routeLine={routeLine} suspend={!!clickedLatLng} />
        <OpenPopupForSelection
          selectedLocation={selectedLocation}
          suspend={!!clickedLatLng}
          markerRefs={markerRefs}
          route={route}
        />

        {route ? (
          <>
            {routeLine?.length ? (
              <>
                {/* glow layer */}
                <Polyline
                  positions={routeLine}
                  pathOptions={{
                    color: '#2563eb',
                    weight: 10,
                    opacity: 0.18,
                  }}
                />
                <Polyline
                  positions={routeLine}
                  pathOptions={{
                    color: '#2563eb',
                    weight: 4,
                    dashArray: '10 10',
                    opacity: 0.95,
                  }}
                />
              </>
            ) : null}
            <CircleMarker
              center={[route.origin.lat, route.origin.lng]}
              radius={7}
              pathOptions={{ color: '#2563eb', fillColor: '#2563eb', fillOpacity: 0.95, weight: 2 }}
            />
            <CircleMarker
              center={[route.destination.lat, route.destination.lng]}
              radius={7}
              pathOptions={{ color: '#2563eb', fillColor: '#2563eb', fillOpacity: 0.95, weight: 2 }}
            />
            {route.via && [Number(route.via.lat), Number(route.via.lng)].every(Number.isFinite) ? (
              <CircleMarker
                center={[route.via.lat, route.via.lng]}
                radius={7}
                pathOptions={{ color: '#2563eb', fillColor: '#2563eb', fillOpacity: 0.95, weight: 2 }}
              />
            ) : null}
          </>
        ) : null}

        {clickedLatLng ? (
          <Marker position={[clickedLatLng.lat, clickedLatLng.lng]} icon={pinActive}>
            <Popup
              position={[clickedLatLng.lat, clickedLatLng.lng]}
              closeButton={false}
              onClose={() => setClickedLatLng(null)}
            >
              <div className="storymap-popup-card w-[min(100vw-2rem,320px)] max-w-[320px] overflow-hidden rounded-2xl bg-white shadow-lg">
                <PopupHeader title={t('map.addNewLocation')} />
                <div className="p-3">
                  <LocationForm
                    latlng={clickedLatLng}
                    onCancel={() => setClickedLatLng(null)}
                    tagLocations={tagLocations ?? []}
                    onTaggedLocationClick={undefined}
                    onCreated={(row) => {
                      onLocationCreated?.(row)
                      setClickedLatLng(null)
                    }}
                  />
                </div>
              </div>
            </Popup>
          </Marker>
        ) : null}

        {searchMarker && !clickedLatLng ? (
          <Marker
            position={[searchMarker.latitude, searchMarker.longitude]}
            icon={pinActive}
            eventHandlers={{
              click: () => onClearSearchMarker?.(),
            }}
          >
              <Popup closeButton={false}>
                <div className="storymap-popup-card w-[min(100vw-2rem,320px)] max-w-[320px] overflow-hidden rounded-2xl bg-white shadow-lg">
                <PopupHeader title={t('map.searchResult')} />
                  <div className="max-h-[min(60vh,180px)] overflow-y-auto p-3 text-sm text-zinc-700">{searchMarker.name}</div>
              </div>
            </Popup>
          </Marker>
        ) : null}

        {userLocation ? (
          <Marker position={[userLocation.latitude, userLocation.longitude]} icon={pinUser}>
            <Popup closeButton={false}>
              <div className="storymap-popup-card w-[min(100vw-2rem,280px)] max-w-[280px] overflow-hidden rounded-2xl bg-white shadow-lg">
                <PopupHeader title={t('map.myLocation')} />
                <div className="p-3 text-sm text-zinc-700">{t('map.locationTrackingOn')}</div>
              </div>
            </Popup>
          </Marker>
        ) : null}

        {locations.map((loc) => {
          const isSaved = savedLocationIds?.has?.(loc.id) ?? false
          const isOwned = ownedLocationIds?.has?.(loc.id) ?? false
          const isSelected = selectedLocation?.id === loc.id
          const isHighlighted = highlightedLocationIds?.has?.(loc.id) ?? false
          const isVibeHighlighted = highlightedVibeLocationIds?.has?.(loc.id) ?? false
          const hasActiveVibe = String(activeVibe ?? '').trim().length > 0
        const isMinimized = minimizedLocationIds?.has?.(loc.id) ?? false
          const isRouteOrigin = route && String(route?.origin?.id ?? '') && String(route?.origin?.id ?? '') === String(loc.id)
          const isRouteDestination =
            route && String(route?.destination?.id ?? '') && String(route?.destination?.id ?? '') === String(loc.id)
          const isRouteVia =
            route && routeViaId != null && String(routeViaId) === String(loc.id)

          const openFromLabel = () => {
            setMinimizedLocationIds((prev) => {
              const next = new Set(prev)
              next.delete(loc.id)
              return next
            })
            onSelectLocation?.(loc)
            try {
              markerRefs.current?.[loc.id]?.openPopup?.()
            } catch {
              // ignore
            }
          }

          return (
            <Marker
              key={loc.id}
              ref={(instance) => {
                if (instance) markerRefs.current[loc.id] = instance
                else delete markerRefs.current[loc.id]
              }}
              position={[loc.latitude, loc.longitude]}
              icon={
                isRouteOrigin
                  ? pinInactive
                  : isRouteDestination || isRouteVia
                    ? pinActive
                  : isVibeHighlighted && hasActiveVibe
                  ? pinVibeOrange
                  : isSelected
                    ? pinActive
                    : isHighlighted
                      ? pinHighlighted
                      : isVibeHighlighted
                        ? pinVibe
                        : pinInactive
              }
              eventHandlers={{
                click: () => {
                  if (isMinimized) {
                    setMinimizedLocationIds((prev) => {
                      const next = new Set(prev)
                      next.delete(loc.id)
                      return next
                    })
                  }
                  onSelectLocation?.(loc)
                },
                popupopen: () => {
                  // Enlarge = not minimized.
                  setMinimizedLocationIds((prev) => {
                    if (!prev?.has?.(loc.id)) return prev
                    const next = new Set(prev)
                    next.delete(loc.id)
                    return next
                  })
                },
                popupclose: () => {
                  if (!route) return
                  const isOrigin = routeOriginId != null && String(routeOriginId) === String(loc.id)
                  const isDest = routeDestId != null && String(routeDestId) === String(loc.id)
                  const isVia = routeViaId != null && String(routeViaId) === String(loc.id)
                  if (!isOrigin && !isDest && !isVia) return
                  if (isVia && route?.focusVia) {
                    setRoute((prev) => (prev && typeof prev === 'object' ? { ...prev, focusVia: false } : prev))
                  }
                  setMinimizedLocationIds((prev) => {
                    if (prev?.has?.(loc.id)) return prev
                    const next = new Set(prev)
                    next.add(loc.id)
                    return next
                  })
                },
              }}
            >
              {isMinimized ? (
                <Tooltip
                  permanent
                  direction="top"
                  offset={[0, -26]}
                  opacity={1}
                  interactive
                  eventHandlers={{
                    click: () => openFromLabel(),
                  }}
                  className="!cursor-pointer !bg-[var(--sm-accent)] !text-white !border !border-white/30 !rounded-full !px-2 !py-1 !shadow-lg"
                >
                  <span className="text-xs font-semibold">{loc.name}</span>
                </Tooltip>
              ) : null}
              <Popup closeButton={false}>
                <div className="storymap-popup-card flex h-[min(72vh,460px)] w-[min(100vw-2rem,320px)] max-w-[320px] flex-col overflow-hidden rounded-2xl bg-white shadow-lg">
                  <PopupHeader
                    title={loc.name}
                    onMinimize={() => {
                      setMinimizedLocationIds((prev) => {
                        const next = new Set(prev)
                        next.add(loc.id)
                        return next
                      })
                    }}
                  />
                  <div className="min-h-0 space-y-3 overflow-y-auto p-4">
                    <LocationAddressSection
                      latitude={loc.latitude}
                      longitude={loc.longitude}
                      locale={locale}
                      t={t}
                      editable={editingLocationId === loc.id}
                    />

                    <StoryBlocksView
                      story={loc.story}
                      locations={linkTargets ?? []}
                      onLocationClick={(target) => onSelectLocation?.(target)}
                      storyLanguage={storyLanguage}
                      onStoryLanguageChange={onStoryLanguageChange}
                      activeVibe={activeVibe}
                      onVibeToggle={onVibeToggle}
                    />

                    <OpeningHoursRow value={loc.opening_hours} t={t} />

                    {!route ? (
                      <WhereToGoNextMapPopup
                        currentLocation={loc}
                        candidates={locations}
                        onSelectLocation={onSelectLocation}
                        vibeLanguage={storyLanguage}
                        onRouteChange={(next) => setRoute(next)}
                        onSearchOpenChange={onWhereToGoSearchOpenChange}
                        savedLocationIds={savedLocationIds}
                      />
                    ) : null}

                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                      }}
                      onClick={async (e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        const url = buildLocationShareUrl(loc.id)
                        try {
                          if (navigator?.share) {
                            await navigator.share({ title: String(loc.name ?? ''), url })
                            return
                          }
                        } catch {
                          // fall back to copy
                        }
                        const ok = await copyText(url)
                        if (!ok) {
                          window.alert(t('map.copyFailed'))
                          return
                        }
                        window.alert(t('map.linkCopied'))
                      }}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-zinc-700 shadow-sm ring-1 ring-zinc-200/80 transition hover:bg-zinc-50"
                      aria-label={t('map.sendLink')}
                      title={t('map.sendLink')}
                    >
                      <Share2 className="h-4 w-4 text-zinc-500" />
                      <span>{t('map.sendLink')}</span>
                    </button>

                    <div className="flex gap-2 border-t border-zinc-100 pt-3">
                      {isOwned ? (
                        <>
                          <button
                            type="button"
                            className="storymap-popup-action"
                            title={t('sidebar.edit')}
                            aria-label={t('sidebar.editLocation')}
                            onClick={() => onEditLocation?.(loc)}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            className="storymap-popup-action"
                            title={t('sidebar.delete')}
                            aria-label={t('sidebar.deleteLocation')}
                            onClick={() => onDeleteLocation?.(loc)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      ) : null}
                      <button
                        type="button"
                        className="storymap-popup-action"
                        title={t('map.directions')}
                        aria-label={t('map.directions')}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          startWalkingRouteFromMyLocationTo(loc)
                        }}
                      >
                        <Navigation className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className="storymap-popup-action"
                        title={isSaved ? t('map.unsave') : t('sidebar.save')}
                        aria-label={isSaved ? t('sidebar.unsaveLocation') : t('sidebar.saveLocation')}
                        onClick={() => onToggleSave?.(loc)}
                      >
                        <Heart className={`h-4 w-4 ${isSaved ? 'fill-[var(--sm-accent)] text-[var(--sm-accent)]' : ''}`} />
                      </button>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}
