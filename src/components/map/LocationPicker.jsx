import React, { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'

const LocationMarker = ({ position, setPosition }) => {
  useMapEvents({
    click(e) {
      setPosition({
        latitude: e.latlng.lat,
        longitude: e.latlng.lng,
      })
    },
  })

  if (!position) return null
  return <Marker position={[position.latitude, position.longitude]} />
}

// Fix: Force map to recalculate size
const InvalidateSize = () => {
  const map = useMap()
  useEffect(() => {
    // Small delay to let container render fully
    const timeout = setTimeout(() => {
      map.invalidateSize()
    }, 100)

    // Also invalidate on window resize
    const handleResize = () => map.invalidateSize()
    window.addEventListener('resize', handleResize)

    return () => {
      clearTimeout(timeout)
      window.removeEventListener('resize', handleResize)
    }
  }, [map])
  return null
}

// Disable scroll zoom
const DisableScrollZoom = () => {
  const map = useMap()
  useEffect(() => {
    map.scrollWheelZoom.disable()
  }, [map])
  return null
}

// Recenter map when center changes
const RecenterMap = ({ center }) => {
  const map = useMap()
  useEffect(() => {
    if (center) {
      map.setView([center.latitude, center.longitude], map.getZoom())
      // Also invalidate after recentering
      setTimeout(() => map.invalidateSize(), 100)
    }
  }, [center, map])
  return null
}

const LocationPicker = ({
  center,
  value,
  onChange,
  label = 'Pin Location on Map',
}) => {
  const [position, setPosition] = useState(value || null)

  useEffect(() => {
    if (value && (value.latitude !== position?.latitude || value.longitude !== position?.longitude)) {
      setPosition(value)
    }
  }, [value])

  const handleSetPosition = (pos) => {
    setPosition(pos)
    onChange?.(pos)
  }

  const defaultCenter = center?.latitude
    ? [center.latitude, center.longitude]
    : [12.9716, 77.5946]

  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-2">
        {label}
        <span className="text-gray-400 font-normal ml-1">
          (click on map to pin location)
        </span>
      </label>

      <div className="h-[250px] rounded-xl overflow-hidden border border-gray-200 relative">
        <MapContainer
          center={position ? [position.latitude, position.longitude] : defaultCenter}
          zoom={15}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={false}
          zoomControl={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <InvalidateSize />
          <DisableScrollZoom />
          <RecenterMap center={position || center} />
          <LocationMarker
            position={position}
            setPosition={handleSetPosition}
          />
        </MapContainer>

        <div className="absolute bottom-2 left-2 bg-black/50 text-white text-[10px] px-2 py-1 rounded-lg pointer-events-none">
          Click to pin • Use +/- to zoom
        </div>
      </div>

      {position && (
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-gray-400">
            📍 {position.latitude.toFixed(6)}, {position.longitude.toFixed(6)}
          </p>
          <button
            type="button"
            onClick={() => {
              setPosition(null)
              onChange?.(null)
            }}
            className="text-xs text-red-500 hover:text-red-600 font-semibold"
          >
            Remove Pin
          </button>
        </div>
      )}
    </div>
  )
}

export default LocationPicker