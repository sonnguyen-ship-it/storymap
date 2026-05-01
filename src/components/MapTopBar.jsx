import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, LogOut, PanelLeft, Search, X } from 'lucide-react'
import { useI18n } from '../i18n/useI18n.js'
import AddressSearchBar from './AddressSearchBar'

function normalizeForMatch(s) {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .trim()
}

export default function MapTopBar({
  userEmail,
  savedLocations = [],
  mobileSidebarOpen = false,
  onToggleMobileSidebar,
  desktopSidebarHidden = false,
  onToggleDesktopSidebar,
  onGeocodePick,
  onSavedLocationPick,
  route,
  onClearRoute,
  onRouteChange,
  searchCloseSignal,
  onLogout,
}) {
  const { t } = useI18n()
  const logOutLabel = t('topBar.logOut')
  const sidebarToggleLabel = mobileSidebarOpen ? t('topBar.closeSidebar') : t('topBar.openSidebar')
  const desktopToggleLabel = desktopSidebarHidden ? 'Show panel' : 'Hide panel'
  const fromName = String(route?.origin?.name ?? '').trim()
  const toName = String(route?.destination?.name ?? '').trim()
  const hasRoute = !!(route && (fromName || toName))

  const [pickerOpen, setPickerOpen] = useState(false)
  const [pickerTarget, setPickerTarget] = useState(/** @type {'origin'|'destination'|null} */ (null))
  const [pickerQuery, setPickerQuery] = useState('')
  const pickerRef = useRef(null)

  const options = useMemo(() => {
    const q = normalizeForMatch(pickerQuery)
    const list = Array.isArray(savedLocations) ? savedLocations : []
    const filtered = q ? list.filter((l) => normalizeForMatch(l?.name).includes(q)) : list
    return filtered.slice(0, 30)
  }, [pickerQuery, savedLocations])

  useEffect(() => {
    if (!pickerOpen) return
    function onDocPointerDown(e) {
      const root = pickerRef.current
      const target = e?.target
      if (target && root?.contains?.(target)) return
      setPickerOpen(false)
      setPickerTarget(null)
    }
    document.addEventListener('mousedown', onDocPointerDown, true)
    document.addEventListener('touchstart', onDocPointerDown, true)
    return () => {
      document.removeEventListener('mousedown', onDocPointerDown, true)
      document.removeEventListener('touchstart', onDocPointerDown, true)
    }
  }, [pickerOpen])

  function toRoutePoint(loc) {
    if (!loc) return null
    const lat = Number(loc?.latitude ?? loc?.lat)
    const lng = Number(loc?.longitude ?? loc?.lng ?? loc?.lon)
    if (![lat, lng].every(Number.isFinite)) return null
    return {
      id: loc?.id ?? null,
      lat,
      lng,
      name: String(loc?.name ?? loc?.display_name ?? '').trim(),
    }
  }

  /** While walking: first pick sets destination; once origin+destination exist, next pick becomes `via` (middle) and keeps final `destination`. */
  function mergeOnRouteSearchPick(loc) {
    const payload = toRoutePoint(loc)
    if (!payload) return

    onRouteChange?.((prev) => {
      const base = prev && typeof prev === 'object' ? prev : route
      const o = base?.origin
      const d = base?.destination
      const oOk = o && [Number(o.lat), Number(o.lng)].every(Number.isFinite)
      const dOk = d && [Number(d.lat), Number(d.lng)].every(Number.isFinite)

      if (oOk && dOk) {
        return {
          ...base,
          origin: { ...o },
          destination: { ...d },
          via: { ...payload },
          focusVia: true,
        }
      }

      return {
        ...base,
        origin: { ...(base?.origin ?? {}) },
        destination: { ...(base?.destination ?? {}), ...payload },
        via: undefined,
        focusVia: undefined,
      }
    })
  }

  return (
    <header className="relative z-[2000] flex h-14 shrink-0 items-center gap-3 border-b border-zinc-200/90 bg-white px-4 shadow-[0_1px_0_rgba(0,0,0,0.04)]">
      <button
        type="button"
        onClick={() => onToggleMobileSidebar?.()}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500 transition hover:bg-zinc-200 hover:text-zinc-700 sm:hidden"
        title={sidebarToggleLabel}
        aria-label={sidebarToggleLabel}
      >
        {mobileSidebarOpen ? <X className="h-4 w-4" /> : <PanelLeft className="h-4 w-4" />}
      </button>

      <button
        type="button"
        onClick={() => onToggleDesktopSidebar?.()}
        className="hidden h-9 shrink-0 items-center justify-center gap-2 rounded-xl bg-zinc-100 px-3 text-xs font-semibold text-zinc-600 transition hover:bg-zinc-200 hover:text-zinc-800 sm:inline-flex"
        title={desktopToggleLabel}
        aria-label={desktopToggleLabel}
      >
        <PanelLeft className={`h-4 w-4 transition ${desktopSidebarHidden ? 'opacity-70' : ''}`} />
        <span className="hidden md:inline">{desktopToggleLabel}</span>
      </button>

      <div className="min-w-0 flex-1 max-w-2xl">
        {hasRoute ? (
          <div className="flex items-center gap-2">
            <div className="hidden shrink-0 items-center gap-1 rounded-full bg-zinc-100 px-2 py-1 text-[11px] font-semibold text-zinc-600 ring-1 ring-zinc-200/70 sm:inline-flex">
              <span className="max-w-[140px] truncate">{fromName || t('common.selectedPlace')}</span>
              <span className="text-zinc-400">→</span>
              <span className="max-w-[140px] truncate">{toName || t('common.selectedPlace')}</span>
            </div>
            <div className="min-w-0 flex-1">
              <AddressSearchBar
                localLocations={savedLocations}
                hideSavedNameMatches
                floating={false}
                autoFocus
                closeSignal={searchCloseSignal}
                onPick={(r) => {
                  onGeocodePick?.(r)
                  mergeOnRouteSearchPick({ lat: r?.lat, lon: r?.lon, display_name: r?.display_name })
                }}
                onPickSavedLocation={(loc) => {
                  mergeOnRouteSearchPick(loc)
                  onSavedLocationPick?.(loc)
                }}
                prefixSlot={
                  <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-600">
                    On route
                  </span>
                }
              />
            </div>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onClearRoute?.()}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500 transition hover:bg-zinc-200 hover:text-zinc-700"
              aria-label="Clear route"
              title="Clear route"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <AddressSearchBar
            localLocations={savedLocations}
            onPick={onGeocodePick}
            onPickSavedLocation={onSavedLocationPick}
            closeSignal={searchCloseSignal}
          />
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className="hidden max-w-[160px] truncate text-xs text-zinc-500 sm:inline" title={userEmail}>
          {userEmail}
        </span>
        <button
          type="button"
          onClick={onLogout}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500 transition hover:bg-zinc-200 hover:text-zinc-700"
          title={logOutLabel}
          aria-label={logOutLabel}
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  )
}
