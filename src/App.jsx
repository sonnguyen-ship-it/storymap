import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import L from 'leaflet'
import { supabase, supabaseInitError } from './lib/supabase'
import Login from './pages/Login'
import Signup from './pages/Signup'
import MapView from './components/Map'
import Sidebar from './components/Sidebar'
import EditLocationModal from './components/EditLocationModal'

function AuthGate({ session, authReady, children }) {
  const location = useLocation()
  if (!authReady) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-zinc-950 text-zinc-50">
        <div className="text-sm text-zinc-300">Loading session…</div>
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

  const [selectedLocation, setSelectedLocation] = useState(null)
  const userEmail = session?.user?.email ?? '—'

  function handleGeocodePick(item) {
    const lat = Number(item?.lat)
    const lon = Number(item?.lon)
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return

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
      name: item?.display_name ?? 'Selected place',
      latitude: lat,
      longitude: lon,
      story: '',
      image_url: null,
      created_at: new Date().toISOString(),
    })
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
        setSelectedLocation(null)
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

  async function refreshData() {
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
    setOwnLocations(own ?? [])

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
      return
    }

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

  useEffect(() => {
    if (!session) return
    refreshData().catch((err) => {
      setOwnLocations([])
      setSavedLocations([])
      console.error('Failed to load StoryMap data from Supabase:', err)
    })
  }, [session])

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

    const ok = window.confirm(`Delete "${loc.name}"? This cannot be undone.`)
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

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/map" replace />} />
      <Route
        path="/login"
        element={
          !authReady ? (
            <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-50">
              <div className="text-sm text-zinc-300">Loading session…</div>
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
            <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-50">
              <div className="text-sm text-zinc-300">Loading session…</div>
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
            <div className="min-h-screen bg-zinc-950 text-zinc-50 flex items-center justify-center p-6">
              <div className="w-full max-w-xl rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
                <div className="text-2xl font-semibold">StoryMap</div>
                <div className="mt-2 text-sm text-zinc-300">{supabaseInitError}</div>
                <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-xs text-zinc-300">
                  <div>Example:</div>
                  <div className="mt-2 font-mono">
                    VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
                    <br />
                    VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
                  </div>
                </div>
                <div className="mt-4 text-sm text-zinc-400">
                  After updating env vars, restart <span className="font-mono">npm run dev</span>.
                </div>
              </div>
            </div>
          ) : (
            <AuthGate session={session} authReady={authReady}>
            <div className="h-screen w-screen flex flex-col">
              <div className="flex min-h-0 flex-1 w-full">
                <div className="w-[380px] shrink-0">
                  <Sidebar
                    userEmail={userEmail}
                    ownLocations={ownLocations}
                    savedLocations={savedLocations}
                    savedLocationIds={savedLocationIds}
                    onSelectLocation={(loc) => setSelectedLocation(loc)}
                    onToggleSave={(loc) => onToggleSaveLocation(loc).catch(() => {})}
                    onLogout={onLogout}
                    onGeocodePick={handleGeocodePick}
                    onEditLocation={(loc) => setEditingLocation(loc)}
                    onDeleteLocation={(loc) => onDeleteLocation(loc).catch(() => {})}
                  />
                </div>

                <div className="relative min-h-0 flex-1 h-full">
                  {editingLocation ? (
                    <EditLocationModal
                      location={editingLocation}
                      tagLocations={ownLocations}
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
                    locations={Array.from(
                      new globalThis.Map([...ownLocations, ...savedLocations].map((l) => [l.id, l])).values(),
                    )}
                    selectedLocation={selectedLocation}
                    onSelectLocation={(loc) => setSelectedLocation(loc)}
                    onMapReady={setLeafletMap}
                    linkTargets={[...ownLocations, ...savedLocations]}
                    tagLocations={ownLocations}
                    savedLocations={savedLocations}
                    savedLocationIds={savedLocationIds}
                    ownedLocationIds={ownedLocationIds}
                    onToggleSave={(loc) => onToggleSaveLocation(loc).catch(() => {})}
                    onEditLocation={(loc) => setEditingLocation(loc)}
                    onDeleteLocation={(loc) => onDeleteLocation(loc).catch(() => {})}
                    onLocationCreated={(row) => {
                      setOwnLocations((prev) => [row, ...prev])
                      setSelectedLocation(row)
                      refreshData().catch((err) => {
                        console.error('Failed to refresh StoryMap data after create:', err)
                      })
                    }}
                  />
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
