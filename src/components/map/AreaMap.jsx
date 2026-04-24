import React, { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'

const InvalidateSize = () => {
  const map = useMap()
  useEffect(() => {
    const timeout = setTimeout(() => {
      map.invalidateSize()
    }, 100)

    const handleResize = () => map.invalidateSize()
    window.addEventListener('resize', handleResize)

    return () => {
      clearTimeout(timeout)
      window.removeEventListener('resize', handleResize)
    }
  }, [map])
  return null
}

const DisableScrollZoom = () => {
  const map = useMap()
  useEffect(() => {
    map.scrollWheelZoom.disable()
  }, [map])
  return null
}

const AreaMap = ({ center, zoom = 14, className = '' }) => {
  if (!center?.latitude || !center?.longitude) {
    return (
      <div className={`bg-gray-100 rounded-2xl flex items-center justify-center ${className}`}>
        <div className="text-center text-gray-400">
          <span className="text-4xl block mb-2">📍</span>
          <p className="text-sm">Location not available</p>
        </div>
      </div>
    )
  }

  return (
    <MapContainer
      center={[center.latitude, center.longitude]}
      zoom={zoom}
      className={`rounded-2xl z-0 ${className}`}
      style={{ height: '100%', width: '100%', minHeight: '300px' }}
      scrollWheelZoom={false}
      zoomControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <InvalidateSize />
      <DisableScrollZoom />
      <Marker position={[center.latitude, center.longitude]}>
        <Popup>
          <span className="font-semibold">📍 Area Center</span>
        </Popup>
      </Marker>
    </MapContainer>
  )
}

export default AreaMap