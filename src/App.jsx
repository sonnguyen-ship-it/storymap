import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import L from 'leaflet'
import { supabase, supabaseInitError } from './lib/supabase'
import { useI18n } from './i18n/useI18n.js'
import Login from './pages/Login'
import Signup from './pages/Signup'
import MapView from './components/Map'
import MapTopBar from './components/MapTopBar'
import Sidebar from './components/Sidebar'
import EditLocationModal from './components/EditLocationModal'
import LanguageSwitcher from './components/LanguageSwitcher'
import { storyHasLabel } from './lib/storyBlocks.js'

function AuthGate({ session, authReady, children }) {
  const location = useLocation()
  const { t } = useI18n()
  if (!authReady) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#ebebeb] text-zinc-600">
        <div className="rounded-2xl bg-white px-6 py-4 text-sm shadow-lg ring-1 ring-zinc-200/80">
          {t('common.loadingSession')}
        </div>
      </div>
    )
  }
  if (!session) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?next=${next}`} replace />
  }
  return children
}

function AppRoutes() {
  const { t, locale } = useI18n()
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [leafletMap, setLeafletMap] = useState(null)
  const [editingLocation, setEditingLocation] = useState(null)
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const [ownLocations, setOwnLocations] = useState([])
  const [savedLocations, setSavedLocations] = useState([])
  const savedLocationIds = useMemo(() => new Set(savedLocations.map((l) => l.id)), [savedLocations])
  const ownedLocationIds = useMemo(() => new Set(ownLocations.map((l) => l.id)), [ownLocations])
  const mapLocations = useMemo(
    () =>
      Array.from(new globalThis.Map([...ownLocations, ...savedLocations].map((l) => [l.id, l])).values()),
    [ownLocations, savedLocations],
  )
  const locationById = useMemo(() => new globalThis.Map(mapLocations.map((l) => [l.id, l])), [mapLocations])

  const [locationLists, setLocationLists] = useState([])
  const [activeListId, setActiveListId] = useState(null)
  const [listsNotice, setListsNotice] = useState(null)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [desktopSidebarHidden, setDesktopSidebarHidden] = useState(() => {
    try {
      return localStorage.getItem('storymap:sidebarHidden') === '1'
    } catch {
      return false
    }
  })
  const [storyLanguage, setStoryLanguage] = useState(locale)
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [searchMarker, setSearchMarker] = useState(null)
  const [activeVibe, setActiveVibe] = useState('')
  const [route, setRoute] = useState(null)
  const [topSearchCloseSignal, setTopSearchCloseSignal] = useState(0)
  const userEmail = session?.user?.email ?? '—'
  const deepLinkLocId = searchParams.get('loc')

  useEffect(() => {
    try {
      localStorage.setItem('storymap:sidebarHidden', desktopSidebarHidden ? '1' : '0')
    } catch {
      // ignore
    }
  }, [desktopSidebarHidden])

  // When the desktop sidebar toggles, keep the map view stable:
  // resize the Leaflet canvas without panning, then restore center/zoom.
  useEffect(() => {
    if (!leafletMap) return
    const center = leafletMap.getCenter?.()
    const zoom = leafletMap.getZoom?.()

    const run = () => {
      try {
        leafletMap.invalidateSize?.({ pan: false })
      } catch {
        // ignore
      }
      if (!center || typeof zoom !== 'number') return
      try {
        leafletMap.setView?.(center, zoom, { animate: false })
      } catch {
        // ignore
      }
    }

    const raf1 = requestAnimationFrame(() => requestAnimationFrame(run))
    return () => cancelAnimationFrame(raf1)
  }, [desktopSidebarHidden, leafletMap])

  function handleGeocodePick(item) {
    const lat = Number(item?.lat)
    const lon = Number(item?.lon)
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return

    setSearchMarker({
      id: 'search-marker',
      name: item?.display_name ?? t('common.selectedPlace'),
      latitude: lat,
      longitude: lon,
    })

    // Avoid fighting FlyTo while we use imperative map navigation for bbox results.
    setSelectedLocation(null)

    const bb = item?.boundingbox
    if (leafletMap && Array.isArray(bb) && bb.length === 4) {
      const south = Number(bb[0])
      const north = Number(bb[1])
      const west = Number(bb[2])
      const east = Number(bb[3])
      if ([south, north, west, east].every(Number.isFinite)) {
        leafletMap.fitBounds(L.latLngBounds(L.latLng(south, west), L.latLng(north, east)), {
          padding: [24, 24],
          maxZoom: 16,
        })
        return
      }
    }

    if (leafletMap) {
      leafletMap.flyTo([lat, lon], Math.max(leafletMap.getZoom(), 15), { duration: 0.75 })
      return
    }

    // Fallback if map isn't ready yet: still move selection logic once map mounts.
    setSelectedLocation({
      id: 'geocode',
      name: item?.display_name ?? t('common.selectedPlace'),
      latitude: lat,
      longitude: lon,
      story: '',
      image_url: null,
      created_at: new Date().toISOString(),
    })
  }

  function handleSavedLocationPick(loc) {
    if (!loc) return
    const lat = Number(loc?.latitude ?? loc?.lat)
    const lng = Number(loc?.longitude ?? loc?.lng ?? loc?.lon)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return
    setSearchMarker(null)
    setSelectedLocation({ ...loc, latitude: lat, longitude: lng })
    if (leafletMap) {
      leafletMap.flyTo([lat, lng], Math.max(leafletMap.getZoom(), 15), { duration: 0.6 })
    }
  }

  function postAuthRedirect() {
    const nextRaw = searchParams.get('next')
    if (!nextRaw) {
      navigate('/map', { replace: true })
      return
    }

    let decoded = nextRaw
    try {
      decoded = decodeURIComponent(nextRaw)
    } catch {
      // ignore decode errors
    }

    // Only allow in-app redirects (avoid open redirects).
    if (!decoded.startsWith('/')) {
      navigate('/map', { replace: true })
      return
    }

    navigate(decoded, { replace: true })
  }

  useEffect(() => {
    let mounted = true

    if (!supabase) {
      setAuthReady(true)
      return () => {}
    }

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return
        setSession(data?.session ?? null)
        setAuthReady(true)
      })
      .catch(() => {
        if (!mounted) return
        setSession(null)
        setAuthReady(true)
      })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return
      setSession(nextSession)
      if (!nextSession) {
        setOwnLocations([])
        setSavedLocations([])
        setLocationLists([])
        setActiveListId(null)
        setListsNotice(null)
        setSelectedLocation(null)
        setSearchMarker(null)
        setMobileSidebarOpen(false)
        navigate('/login', { replace: true })
      }
    })

    return () => {
      mounted = false
      sub?.subscription?.unsubscribe()
    }
  }, [navigate])

  // If the user is authenticated, keep them out of /login and /signup.
  // This makes "Create account" feel like it worked (redirects to the map).
  useEffect(() => {
    if (!authReady) return
    if (!session) return
    if (location.pathname === '/login' || location.pathname === '/signup') {
      navigate('/map', { replace: true })
    }
  }, [authReady, session, location.pathname, navigate])

  async function loadLocationLists() {
    if (!supabase) return
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setLocationLists([])
      setListsNotice(null)
      return
    }
    const { data: listsRows, error: listsError } = await supabase
      .from('location_lists')
      .select('*')
      .eq('user_id', user.id)
      .order('sort_index', { ascending: true })
    if (listsError) {
      console.warn('StoryMap: location_lists (run supabase/migrations/001_location_lists.sql?):', listsError.message ?? listsError)
      setLocationLists([])
      setListsNotice(t('lists.schemaMissing'))
      return
    }
    const lists = listsRows ?? []
    const listIds = lists.map((l) => l.id)
    let itemsRows = []
    if (listIds.length) {
      const { data: items, error: itemsError } = await supabase
        .from('location_list_items')
        .select('*')
        .in('list_id', listIds)
        .order('sort_index', { ascending: true })
      if (itemsError) {
        console.warn('StoryMap: location_list_items:', itemsError.message ?? itemsError)
        setLocationLists([])
        setListsNotice(t('lists.schemaMissing'))
        return
      }
      itemsRows = items ?? []
    }
    const nested = lists.map((list) => ({
      ...list,
      items: itemsRows.filter((i) => i.list_id === list.id).sort((a, b) => a.sort_index - b.sort_index),
    }))
    setLocationLists(nested)
    setListsNotice(null)
  }

  async function refreshData(options = {}) {
    const mergeOwnRow = options?.mergeOwnRow
    if (!supabase) return
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data: own, error: ownError } = await supabase
      .from('locations')
      .select('*')
      .order('created_at', { ascending: false })
    if (ownError) throw ownError
    const ownList = own ?? []
    // After insert, a fast refresh can briefly omit the new row; keep the client row if missing.
    if (mergeOwnRow?.id && !ownList.some((l) => l.id === mergeOwnRow.id)) {
      setOwnLocations([mergeOwnRow, ...ownList])
    } else {
      setOwnLocations(ownList)
    }

    // NOTE: Avoid PostgREST relationship selects here.
    // Some Supabase setups/views can cause confusing SQL generation around ordering/joins.
    // This two-step query is robust and still only returns rows for the current user (RLS).
    const { data: savedRows, error: savedError } = await supabase
      .from('saved_locations')
      .select('location_id')
    if (savedError) throw savedError

    const ids = (savedRows ?? []).map((r) => r.location_id).filter(Boolean)
    if (!ids.length) {
      setSavedLocations([])
    } else {
      const { data: savedLocs, error: savedLocsError } = await supabase
        .from('locations')
        .select('*')
        .in('id', ids)
      if (savedLocsError) throw savedLocsError

      const flattened = savedLocs ?? []
      flattened.sort((a, b) => {
        const ta = Date.parse(a?.created_at ?? '') || 0
        const tb = Date.parse(b?.created_at ?? '') || 0
        return tb - ta
      })
      setSavedLocations(flattened)
    }

    await loadLocationLists()
  }

  useEffect(() => {
    if (!session) return
    refreshData().catch((err) => {
      setOwnLocations([])
      setSavedLocations([])
      setLocationLists([])
      setActiveListId(null)
      setListsNotice(null)
      setSearchMarker(null)
      console.error('Failed to load StoryMap data from Supabase:', err)
    })
  }, [session])

  // Deep-link support: /map?loc=<id> opens that location.
  useEffect(() => {
    if (!session) return
    const id = String(deepLinkLocId ?? '').trim()
    if (!id) return
    const loc = locationById.get(id)
    if (!loc) return
    setSearchMarker(null)
    setSelectedLocation(loc)
    setMobileSidebarOpen(false)
    if (leafletMap) {
      leafletMap.flyTo([loc.latitude, loc.longitude], Math.max(leafletMap.getZoom(), 15), { duration: 0.6 })
    }
  }, [deepLinkLocId, leafletMap, locationById, session])

  async function onToggleSaveLocation(loc) {
    if (!supabase) throw new Error(supabaseInitError ?? 'Supabase is not configured')
    const isSaved = savedLocationIds.has(loc.id)

    if (isSaved) {
      const { error } = await supabase.from('saved_locations').delete().eq('location_id', loc.id)
      if (error) throw error
    } else {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      const { error } = await supabase.from('saved_locations').insert({
        user_id: user.id,
        location_id: loc.id,
      })
      if (error) throw error
    }

    await refreshData()
  }

  async function onLogout() {
    if (!supabase) return
    await supabase.auth.signOut()
  }

  async function onDeleteLocation(loc) {
    if (!supabase) return
    if (!loc?.id) return

    const ok = window.confirm(t('delete.confirm', { name: loc.name }))
    if (!ok) return

    const { error } = await supabase.from('locations').delete().eq('id', loc.id)
    if (error) {
      console.error('Failed to delete location:', error)
      return
    }

    setOwnLocations((prev) => prev.filter((l) => l.id !== loc.id))
    setSavedLocations((prev) => prev.filter((l) => l.id !== loc.id))
    setSelectedLocation((prev) => (prev?.id === loc.id ? null : prev))
  }

  async function onCreateLocationList() {
    if (!supabase) return
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return
      const { data: topList, error: topErr } = await supabase
        .from('location_lists')
        .select('sort_index')
        .eq('user_id', user.id)
        .order('sort_index', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (topErr) throw topErr
      const nextSort = (topList?.sort_index ?? -1) + 1
      const { error } = await supabase.from('location_lists').insert({
        user_id: user.id,
        name: t('lists.newListName'),
        sort_index: nextSort,
      })
      if (error) throw error
      await loadLocationLists()
    } catch (err) {
      console.error('Failed to create list:', err)
      setListsNotice(t('lists.createFailed', { detail: err?.message ?? String(err) }))
    }
  }

  async function onRenameLocationList(listId, name) {
    if (!supabase) return
    const trimmed = String(name ?? '').trim()
    if (!trimmed) return
    const { error } = await supabase.from('location_lists').update({ name: trimmed }).eq('id', listId)
    if (error) {
      console.error('Failed to rename list:', error)
      return
    }
    await loadLocationLists()
  }

  async function onDeleteLocationList(listId) {
    if (!supabase) return
    const ok = window.confirm(t('lists.deleteListConfirm'))
    if (!ok) return
    const { error } = await supabase.from('location_lists').delete().eq('id', listId)
    if (error) {
      console.error('Failed to delete list:', error)
      return
    }
    if (activeListId === listId) setActiveListId(null)
    await loadLocationLists()
  }

  const highlightedLocationIds = useMemo(() => {
    const list = locationLists.find((l) => l.id === activeListId)
    if (!list) return new Set()
    return new Set((list.items ?? []).map((i) => i.location_id).filter(Boolean))
  }, [locationLists, activeListId])

  const highlightedVibeLocationIds = useMemo(() => {
    const key = String(activeVibe ?? '').trim()
    if (!key) return new Set()
    return new Set(mapLocations.filter((l) => storyHasLabel(l?.story ?? '', key)).map((l) => l.id))
  }, [activeVibe, mapLocations])

  const activeListName = useMemo(() => {
    const list = locationLists.find((l) => l.id === activeListId)
    return list?.name ?? ''
  }, [locationLists, activeListId])

  async function onAddLocationToList(listId, locationId) {
    if (!supabase) return
    const { data: topRow, error: qe } = await supabase
      .from('location_list_items')
      .select('sort_index')
      .eq('list_id', listId)
      .order('sort_index', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (qe) {
      console.error('Failed to read list items:', qe)
      return
    }
    const nextSort = (topRow?.sort_index ?? -1) + 1
    const { error } = await supabase.from('location_list_items').insert({
      list_id: listId,
      location_id: locationId,
      sort_index: nextSort,
    })
    if (error) {
      if (error.code === '23505') return
      console.error('Failed to add to list:', error)
      return
    }
    await loadLocationLists()
  }

  async function onRemoveLocationFromList(itemRowId) {
    if (!supabase) return
    const { error } = await supabase.from('location_list_items').delete().eq('id', itemRowId)
    if (error) {
      console.error('Failed to remove from list:', error)
      return
    }
    await loadLocationLists()
  }

  async function onReorderListItems(listId, orderedItemRowIds) {
    if (!supabase || !orderedItemRowIds?.length) return
    for (let i = 0; i < orderedItemRowIds.length; i++) {
      const { error } = await supabase
        .from('location_list_items')
        .update({ sort_index: i })
        .eq('id', orderedItemRowIds[i])
        .eq('list_id', listId)
      if (error) {
        console.error('Failed to reorder list:', error)
        return
      }
    }
    await loadLocationLists()
  }

  async function onMoveListItemToList(itemRowId, _fromListId, toListId, locationId) {
    if (!supabase) return
    const { error: delErr } = await supabase.from('location_list_items').delete().eq('id', itemRowId)
    if (delErr) {
      console.error('Failed to move list item:', delErr)
      return
    }
    await onAddLocationToList(toListId, locationId)
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/map" replace />} />
      <Route
        path="/login"
        element={
          !authReady ? (
            <div className="flex min-h-screen items-center justify-center bg-[#ebebeb] text-zinc-600">
              <div className="rounded-2xl bg-white px-6 py-4 text-sm shadow-lg ring-1 ring-zinc-200/80">
                {t('common.loadingSession')}
              </div>
            </div>
          ) : session ? (
            <Navigate to="/map" replace />
          ) : (
            <Login
              onSwitchToSignup={() => navigate('/signup')}
              onLoggedIn={postAuthRedirect}
            />
          )
        }
      />
      <Route
        path="/signup"
        element={
          !authReady ? (
            <div className="flex min-h-screen items-center justify-center bg-[#ebebeb] text-zinc-600">
              <div className="rounded-2xl bg-white px-6 py-4 text-sm shadow-lg ring-1 ring-zinc-200/80">
                {t('common.loadingSession')}
              </div>
            </div>
          ) : session ? (
            <Navigate to="/map" replace />
          ) : (
            <Signup
              onSwitchToLogin={() => navigate('/login')}
              onSignedUp={postAuthRedirect}
            />
          )
        }
      />

      <Route
        path="/map"
        element={
          supabaseInitError ? (
            <div
              className="notranslate relative min-h-screen bg-[#ebebeb] text-zinc-800 flex items-center justify-center p-6"
              translate="no"
            >
              <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
                <LanguageSwitcher />
              </div>
              <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl ring-1 ring-zinc-200/80">
                <div className="text-2xl font-semibold tracking-tight text-zinc-900">{t('config.title')}</div>
                <div className="mt-2 text-sm text-zinc-600">{supabaseInitError}</div>
                <div className="mt-4 rounded-xl bg-zinc-50 p-3 text-xs text-zinc-600 ring-1 ring-zinc-200/80">
                  <div className="font-medium text-zinc-700">{t('config.exampleBlock')}</div>
                  <div className="mt-2 font-mono text-[11px] leading-relaxed">
                    VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
                    <br />
                    VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
                  </div>
                </div>
                <div className="mt-4 text-sm text-zinc-500">
                  {t('common.afterUpdatingEnvBefore')}
                  <span className="font-mono text-zinc-700">{t('config.restartDev')}</span>
                  {t('common.afterUpdatingEnvAfter')}
                </div>
              </div>
            </div>
          ) : (
            <AuthGate session={session} authReady={authReady}>
            <div
              className="notranslate flex h-[100dvh] w-screen flex-col bg-[#ebebeb]"
              translate="no"
            >
              <MapTopBar
                userEmail={userEmail}
                savedLocations={mapLocations}
                mobileSidebarOpen={mobileSidebarOpen}
                onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)}
                desktopSidebarHidden={desktopSidebarHidden}
                onToggleDesktopSidebar={() => setDesktopSidebarHidden((v) => !v)}
                onGeocodePick={handleGeocodePick}
                onSavedLocationPick={handleSavedLocationPick}
                route={route}
                onClearRoute={() => setRoute(null)}
                onRouteChange={setRoute}
                searchCloseSignal={topSearchCloseSignal}
                onLogout={onLogout}
              />
              <div className="relative flex min-h-0 flex-1 w-full overflow-hidden">
                <div
                  className={`hidden h-full min-h-0 w-[320px] shrink-0 flex-col sm:flex sm:w-[min(33vw,420px)] ${
                    desktopSidebarHidden ? 'sm:hidden' : ''
                  }`}
                >
                  <Sidebar
                    ownLocations={ownLocations}
                    savedLocations={savedLocations}
                    savedLocationIds={savedLocationIds}
                    locationLists={locationLists}
                    locationById={locationById}
                    activeListId={activeListId}
                    onSelectList={(listId) => setActiveListId((prev) => (prev === listId ? null : listId))}
                    listsNotice={listsNotice}
                    onDismissListsNotice={() => setListsNotice(null)}
                    onCreateLocationList={onCreateLocationList}
                    onRenameLocationList={onRenameLocationList}
                    onDeleteLocationList={onDeleteLocationList}
                    onAddLocationToList={onAddLocationToList}
                    onRemoveLocationFromList={onRemoveLocationFromList}
                    onReorderListItems={onReorderListItems}
                    onMoveListItemToList={onMoveListItemToList}
                    onSelectLocation={(loc) => {
                      setSelectedLocation(loc)
                      if (loc) setSearchMarker(null)
                    }}
                    onToggleSave={(loc) => onToggleSaveLocation(loc).catch(() => {})}
                    onEditLocation={(loc) => setEditingLocation(loc)}
                    onDeleteLocation={(loc) => onDeleteLocation(loc).catch(() => {})}
                  />
                </div>
                <div
                  className={`absolute inset-y-0 left-0 z-[1100] w-[88vw] max-w-[360px] transition-transform min-[520px]:w-[33vw] min-[520px]:max-w-[420px] sm:hidden ${
                    mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                  }`}
                >
                  <Sidebar
                    ownLocations={ownLocations}
                    savedLocations={savedLocations}
                    savedLocationIds={savedLocationIds}
                    locationLists={locationLists}
                    locationById={locationById}
                    activeListId={activeListId}
                    onSelectList={(listId) => setActiveListId((prev) => (prev === listId ? null : listId))}
                    listsNotice={listsNotice}
                    onDismissListsNotice={() => setListsNotice(null)}
                    onCreateLocationList={onCreateLocationList}
                    onRenameLocationList={onRenameLocationList}
                    onDeleteLocationList={onDeleteLocationList}
                    onAddLocationToList={onAddLocationToList}
                    onRemoveLocationFromList={onRemoveLocationFromList}
                    onReorderListItems={onReorderListItems}
                    onMoveListItemToList={onMoveListItemToList}
                    onSelectLocation={(loc) => {
                      setSelectedLocation(loc)
                      if (loc) setSearchMarker(null)
                      setMobileSidebarOpen(false)
                    }}
                    onToggleSave={(loc) => onToggleSaveLocation(loc).catch(() => {})}
                    onEditLocation={(loc) => setEditingLocation(loc)}
                    onDeleteLocation={(loc) => onDeleteLocation(loc).catch(() => {})}
                  />
                </div>
                {mobileSidebarOpen ? (
                  <button
                    type="button"
                    aria-label={t('topBar.closeSidebar')}
                    className="absolute inset-0 z-[1050] bg-zinc-900/30 sm:hidden"
                    onClick={() => setMobileSidebarOpen(false)}
                  />
                ) : null}

                <div className="relative z-0 flex min-h-0 flex-1 flex-col p-2 sm:p-3">
                  <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-white shadow-lg ring-1 ring-zinc-200/70 sm:rounded-2xl">
                  {editingLocation ? (
                    <EditLocationModal
                      location={editingLocation}
                      tagLocations={mapLocations}
                      nearbyCandidates={mapLocations}
                      storyLanguage={storyLanguage}
                      onStoryLanguageChange={setStoryLanguage}
                      onTaggedLocationClick={(loc) => setSelectedLocation(loc)}
                      onNearbyPick={(loc) => {
                        setEditingLocation(null)
                        setSelectedLocation(loc)
                      }}
                      onClose={() => setEditingLocation(null)}
                      onSaved={(updated) => {
                        setEditingLocation(null)
                        setOwnLocations((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
                        setSavedLocations((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
                        setSelectedLocation((prev) => (prev?.id === updated.id ? updated : prev))
                      }}
                    />
                  ) : null}
                  <MapView
                    locations={mapLocations}
                    searchMarker={searchMarker}
                    highlightedLocationIds={highlightedLocationIds}
                    highlightedListName={activeListName}
                    onClearHighlightedList={() => setActiveListId(null)}
                    activeVibe={activeVibe}
                    highlightedVibeLocationIds={highlightedVibeLocationIds}
                    onVibeToggle={(label) =>
                      setActiveVibe((prev) => (String(prev ?? '') === String(label ?? '') ? '' : String(label ?? '')))
                    }
                    onClearVibe={() => setActiveVibe('')}
                    route={route}
                    onRouteChange={setRoute}
                    onWhereToGoSearchOpenChange={(open) => {
                      if (open) setTopSearchCloseSignal((v) => v + 1)
                    }}
                    storyLanguage={storyLanguage}
                    onStoryLanguageChange={setStoryLanguage}
                    editingLocationId={editingLocation?.id ?? null}
                    selectedLocation={selectedLocation}
                    onSelectLocation={(loc) => {
                      setSelectedLocation(loc)
                      if (loc) setSearchMarker(null)
                    }}
                    onClearSearchMarker={() => setSearchMarker(null)}
                    onMapReady={setLeafletMap}
                    mapInstance={leafletMap}
                    linkTargets={mapLocations}
                    tagLocations={mapLocations}
                    savedLocationIds={savedLocationIds}
                    ownedLocationIds={ownedLocationIds}
                    onToggleSave={(loc) => onToggleSaveLocation(loc).catch(() => {})}
                    onEditLocation={(loc) => setEditingLocation(loc)}
                    onDeleteLocation={(loc) => onDeleteLocation(loc).catch(() => {})}
                    onLocationCreated={(row) => {
                      setOwnLocations((prev) => [row, ...prev.filter((l) => l.id !== row.id)])
                      setSelectedLocation(row)
                      refreshData({ mergeOwnRow: row }).catch((err) => {
                        console.error('Failed to refresh StoryMap data after create:', err)
                      })
                    }}
                  />
                  </div>
                </div>
              </div>
            </div>
          </AuthGate>
          )
        }
      />

      <Route path="*" element={<Navigate to="/map" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
