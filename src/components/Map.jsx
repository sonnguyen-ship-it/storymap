import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import LocationForm from './LocationForm'
import StoryWithLinks from './StoryWithLinks'
import { Heart, Pencil, Trash2 } from 'lucide-react'

// Fix default marker icons in Vite builds.
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

function MapClickHandler({ onClickLatLng }) {
  useMapEvents({
    click(e) {
      onClickLatLng?.(e.latlng)
    },
  })
  return null
}

function FlyTo({ target }) {
  const map = useMap()
  useEffect(() => {
    if (!target) return
    map.flyTo([target.latitude, target.longitude], Math.max(map.getZoom(), 14), { duration: 0.6 })
  }, [map, target])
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

export default function Map({
  locations = [],
  selectedLocation,
  onSelectLocation,
  onLocationCreated,
  onMapReady,
  linkTargets,
  tagLocations,
  savedLocations,
  savedLocationIds,
  ownedLocationIds,
  onToggleSave,
  onEditLocation,
  onDeleteLocation,
}) {
  const hanoi = useMemo(() => ({ lat: 21.0278, lng: 105.8342 }), [])
  const [clickedLatLng, setClickedLatLng] = useState(null)

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={[hanoi.lat, hanoi.lng]}
        zoom={13}
        className="h-full w-full"
        preferCanvas
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapReady onMapReady={onMapReady} />

        <MapClickHandler
          onClickLatLng={(latlng) => {
            // If the "new location" pin is showing and the user clicks away,
            // clear it immediately (treat as "cancel") instead of leaving a stray pin.
            if (clickedLatLng) {
              setClickedLatLng(null)
              return
            }

            setClickedLatLng(latlng)
            onSelectLocation?.(null)
          }}
        />

        <FlyTo target={selectedLocation} />

        {clickedLatLng ? (
          <Marker position={[clickedLatLng.lat, clickedLatLng.lng]}>
            <Popup
              position={[clickedLatLng.lat, clickedLatLng.lng]}
              onClose={() => setClickedLatLng(null)}
            >
              <div className="text-sm font-semibold mb-2">Add a new location</div>
              <LocationForm
                latlng={clickedLatLng}
                onCancel={() => setClickedLatLng(null)}
                tagLocations={tagLocations ?? []}
                onTaggedLocationClick={(loc) => onSelectLocation?.(loc)}
                onCreated={(row) => {
                  onLocationCreated?.(row)
                  setClickedLatLng(null)
                }}
              />
            </Popup>
          </Marker>
        ) : null}

        {locations.map((loc) => {
          const isSaved = savedLocationIds?.has?.(loc.id) ?? false
          const isOwned = ownedLocationIds?.has?.(loc.id) ?? false

          return (
          <Marker
            key={loc.id}
            position={[loc.latitude, loc.longitude]}
            eventHandlers={{
              click: () => onSelectLocation?.(loc),
            }}
          >
            <Popup>
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-base font-semibold">{loc.name}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    {isOwned ? (
                      <>
                        <button
                          type="button"
                          className="sm-icon-btn"
                          title="Edit"
                          aria-label="Edit location"
                          onClick={() => onEditLocation?.(loc)}
                        >
                          <Pencil className="h-4 w-4 text-zinc-700" />
                        </button>
                        <button
                          type="button"
                          className="sm-icon-btn"
                          title="Delete"
                          aria-label="Delete location"
                          onClick={() => onDeleteLocation?.(loc)}
                        >
                          <Trash2 className="h-4 w-4 text-zinc-700" />
                        </button>
                      </>
                    ) : null}
                    <button
                      type="button"
                      className="sm-icon-btn"
                      title={isSaved ? 'Unsave' : 'Save'}
                      aria-label={isSaved ? 'Unsave location' : 'Save location'}
                      onClick={() => onToggleSave?.(loc)}
                    >
                      <Heart className={`h-4 w-4 ${isSaved ? 'fill-rose-500 text-rose-500' : 'text-zinc-700'}`} />
                    </button>
                  </div>
                </div>
                {loc.image_url ? (
                  <img
                    src={loc.image_url}
                    alt=""
                    className="w-full max-w-[280px] rounded-lg border border-zinc-200"
                  />
                ) : null}
                <div className="whitespace-pre-wrap text-sm text-zinc-700">
                  <StoryWithLinks
                    story={loc.story}
                    locations={linkTargets ?? []}
                    onLocationClick={(target) => onSelectLocation?.(target)}
                  />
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

