import React, { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'

const createIcon = (emoji, color) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background: ${color};
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        font-size: 16px;
      ">
        ${emoji}
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -20],
  })
}

const complaintIcon = createIcon('🚨', '#EF4444')
const listingRentIcon = createIcon('🏠', '#3B82F6')
const listingSaleIcon = createIcon('🏡', '#10B981')
const listingPGIcon = createIcon('🛏️', '#8B5CF6')
const areaIcon = createIcon('📍', '#F59E0B')

const getListingIcon = (type) => {
  switch (type) {
    case 'SALE': return listingSaleIcon
    case 'PG': return listingPGIcon
    default: return listingRentIcon
  }
}

// Fix: Force map to recalculate size
const InvalidateSize = () => {
  const map = useMap()
  useEffect(() => {
    const timeout = setTimeout(() => {
      map.invalidateSize()
    }, 100)

    // Also re-invalidate after a longer delay for slow renders
    const timeout2 = setTimeout(() => {
      map.invalidateSize()
    }, 500)

    const handleResize = () => map.invalidateSize()
    window.addEventListener('resize', handleResize)

    return () => {
      clearTimeout(timeout)
      clearTimeout(timeout2)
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

const FitBounds = ({ bounds }) => {
  const map = useMap()
  useEffect(() => {
    if (bounds && bounds.length > 1) {
      // Delay to let map size be calculated first
      setTimeout(() => {
        map.invalidateSize()
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 })
      }, 200)
    }
  }, [bounds, map])
  return null
}

const MarkerMap = ({
  center,
  complaints = [],
  listings = [],
  zoom = 14,
  className = '',
  showFilters = true,
}) => {
  const [showComplaints, setShowComplaints] = useState(true)
  const [showListings, setShowListings] = useState(true)

  if (!center?.latitude || !center?.longitude) {
    return (
      <div className={`bg-gray-100 rounded-2xl flex items-center justify-center ${className}`}>
        <div className="text-center text-gray-400">
          <span className="text-4xl block mb-2">🗺️</span>
          <p className="text-sm">Map not available</p>
        </div>
      </div>
    )
  }

  const allPoints = [[center.latitude, center.longitude]]

  const validComplaints = complaints.filter(c => c.latitude && c.longitude)
  const validListings = listings.filter(l =>
    (l.latitude && l.longitude) ||
    (l.location?.latitude && l.location?.longitude)
  )

  validComplaints.forEach(c => allPoints.push([c.latitude, c.longitude]))
  validListings.forEach(l => {
    const lat = l.latitude || l.location?.latitude
    const lng = l.longitude || l.location?.longitude
    if (lat && lng) allPoints.push([lat, lng])
  })

  return (
    <div className="relative">
      {/* Filter Controls */}
      {showFilters && (validComplaints.length > 0 || validListings.length > 0) && (
        <div className="absolute top-3 right-3 z-[1000] bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-3 space-y-2">
          <p className="text-[10px] font-bold text-gray-500 uppercase">Show on Map</p>

          {validComplaints.length > 0 && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showComplaints}
                onChange={() => setShowComplaints(!showComplaints)}
                className="rounded border-gray-300 text-red-500 focus:ring-red-500"
              />
              <span className="text-xs font-semibold text-gray-700">
                🚨 Complaints ({validComplaints.length})
              </span>
            </label>
          )}

          {validListings.length > 0 && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showListings}
                onChange={() => setShowListings(!showListings)}
                className="rounded border-gray-300 text-blue-500 focus:ring-blue-500"
              />
              <span className="text-xs font-semibold text-gray-700">
                🏠 Listings ({validListings.length})
              </span>
            </label>
          )}
        </div>
      )}

      <MapContainer
        center={[center.latitude, center.longitude]}
        zoom={zoom}
        className={`rounded-2xl z-0 ${className}`}
        style={{ height: '100%', width: '100%', minHeight: '400px' }}
        scrollWheelZoom={false}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <InvalidateSize />
        <DisableScrollZoom />
        {allPoints.length > 1 && <FitBounds bounds={allPoints} />}

        {/* Area Center */}
        <Marker position={[center.latitude, center.longitude]} icon={areaIcon}>
          <Popup>
            <div className="text-center">
              <p className="font-bold text-sm">📍 Area Center</p>
            </div>
          </Popup>
        </Marker>

        {/* Complaint Markers */}
        {showComplaints &&
          validComplaints.map(complaint => (
            <Marker
              key={`complaint-${complaint.id}`}
              position={[complaint.latitude, complaint.longitude]}
              icon={complaintIcon}
            >
              <Popup>
                <div className="max-w-[200px]">
                  <p className="font-bold text-sm text-red-600">🚨 {complaint.title}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {complaint.category?.replace(/_/g, ' ')}
                  </p>
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                    {complaint.description}
                  </p>
                  {complaint.status && (
                    <span className="inline-block mt-2 text-[10px] bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-semibold">
                      {complaint.status}
                    </span>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}

        {/* Listing Markers */}
        {showListings &&
          validListings.map(listing => {
            const lat = listing.latitude || listing.location?.latitude
            const lng = listing.longitude || listing.location?.longitude

            return (
              <Marker
                key={`listing-${listing.id}`}
                position={[lat, lng]}
                icon={getListingIcon(listing.listingType)}
              >
                <Popup>
                  <div className="max-w-[220px]">
                    <p className="font-bold text-sm text-blue-600">🏠 {listing.title}</p>
                    {listing.price && (
                      <p className="text-sm font-bold text-green-600 mt-1">
                        ₹{listing.price.toLocaleString('en-IN')}
                        {listing.listingType === 'RENT' || listing.listingType === 'PG' ? '/month' : ''}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      {listing.propertyType} • {listing.listingType}
                    </p>
                    {listing.address && (
                      <p className="text-xs text-gray-400 mt-1">📍 {listing.address}</p>
                    )}
                  </div>
                </Popup>
              </Marker>
            )
          })}
      </MapContainer>

      {/* Zoom hint */}
      <div className="absolute bottom-3 left-3 z-[1000] bg-black/50 text-white text-[10px] px-2 py-1 rounded-lg pointer-events-none">
        Use +/- buttons or pinch to zoom
      </div>
    </div>
  )
}

export default MarkerMap