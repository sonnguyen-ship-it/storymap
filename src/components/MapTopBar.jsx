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

  function setRouteEnd(kind, loc) {
    if (!loc) return
    const lat = Number(loc?.latitude)
    const lng = Number(loc?.longitude)
    if (![lat, lng].every(Number.isFinite)) return

    onRouteChange?.((prev) => {
      const base = prev && typeof prev === 'object' ? prev : route
      const next = {
        ...(base ?? {}),
        origin: { ...(base?.origin ?? {}) },
        destination: { ...(base?.destination ?? {}) },
      }
      const payload = { id: loc?.id ?? null, lat, lng, name: String(loc?.name ?? '') }
      if (kind === 'origin') next.origin = { ...next.origin, ...payload }
      if (kind === 'destination') next.destination = { ...next.destination, ...payload }
      return next
    })

    // If user changes destination in route mode, update the main map popup too.
    if (kind === 'destination') {
      try {
        onSavedLocationPick?.(loc)
      } catch {
        // ignore
      }
    }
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
          <div ref={pickerRef} className="relative w-full">
            <div className="flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-2 shadow-inner ring-1 ring-zinc-200/60">
              <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden />
              <button
                type="button"
                onClick={() => {
                  const isSame = pickerOpen && pickerTarget === 'origin'
                  if (isSame) {
                    setPickerOpen(false)
                    setPickerTarget(null)
                    return
                  }
                  setPickerQuery('')
                  setPickerTarget('origin')
                  setPickerOpen(true)
                }}
                className="inline-flex max-w-[42%] items-center gap-1.5 rounded-full bg-white px-2 py-1 text-[11px] font-semibold text-zinc-900 ring-1 ring-zinc-200/70 hover:bg-zinc-50"
                title={t('common.selectedPlace')}
              >
                <span className="truncate">{fromName || t('common.selectedPlace')}</span>
                <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
              </button>
              <span className="text-xs font-semibold text-zinc-400">→</span>
              <button
                type="button"
                onClick={() => {
                  const isSame = pickerOpen && pickerTarget === 'destination'
                  if (isSame) {
                    setPickerOpen(false)
                    setPickerTarget(null)
                    return
                  }
                  setPickerQuery('')
                  setPickerTarget('destination')
                  setPickerOpen(true)
                }}
                className="inline-flex max-w-[42%] items-center gap-1.5 rounded-full bg-white px-2 py-1 text-[11px] font-semibold text-zinc-900 ring-1 ring-zinc-200/70 hover:bg-zinc-50"
                title={t('common.selectedPlace')}
              >
                <span className="truncate">{toName || t('common.selectedPlace')}</span>
                <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
              </button>
              <div className="flex-1" />
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onClearRoute?.()}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--sm-accent)] text-white ring-1 ring-[var(--sm-accent)]/40 transition hover:bg-[var(--sm-accent)]/90 active:bg-[var(--sm-accent)]"
                aria-label="Clear route"
                title="Clear route"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {pickerOpen ? (
              <div className="absolute left-0 right-0 top-full z-[2100] mt-1 overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-lg">
                <div className="border-b border-zinc-100 p-2">
                  <input
                    value={pickerQuery}
                    onChange={(e) => setPickerQuery(e.target.value)}
                    className="w-full rounded-xl bg-zinc-50 px-3 py-2 text-sm text-zinc-800 outline-none ring-1 ring-zinc-200/70 focus:bg-white focus:ring-[var(--sm-accent)]/35"
                    placeholder={t('search.placeholder')}
                    autoFocus
                  />
                </div>
                <div className="max-h-64 overflow-auto py-1">
                  {options.map((loc) => (
                    <button
                      key={String(loc?.id ?? loc?.name)}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        if (!pickerTarget) return
                        setRouteEnd(pickerTarget, loc)
                        setPickerOpen(false)
                        setPickerTarget(null)
                      }}
                      className="block w-full px-3 py-2 text-left text-sm text-zinc-800 hover:bg-zinc-50"
                    >
                      <span className="line-clamp-1 font-medium">{loc?.name}</span>
                    </button>
                  ))}
                  {!options.length ? (
                    <div className="px-3 py-3 text-sm text-zinc-500">{t('map.whereToGoNextEmpty')}</div>
                  ) : null}
                </div>
              </div>
            ) : null}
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
