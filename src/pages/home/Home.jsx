import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLocation } from '../../context/LocationContext'
import api from '../../services/api'
import AreaCard from '../../components/area/AreaCard'

const Home = () => {
  const { isAuthenticated } = useAuth()
  const { userLocation, locationStatus, requestLocation } = useLocation()
  const [areas, setAreas] = useState([])
  const [topRated, setTopRated] = useState([])
  const [nearbyAreas, setNearbyAreas] = useState([])
  const [loading, setLoading] = useState(true)
  const [nearbyLoading, setNearbyLoading] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  // Fetch nearby areas when location is available
  useEffect(() => {
    if (userLocation?.latitude && userLocation?.longitude) {
      fetchNearbyAreas()
    }
  }, [userLocation])

  const fetchData = async () => {
    try {
      const [areasRes, topRes] = await Promise.all([
        api.get('/areas?page=0&size=12'),
        api.get('/areas/top-rated'),
      ])

      let areaData = []
      if (Array.isArray(areasRes)) areaData = areasRes
      else if (Array.isArray(areasRes?.content)) areaData = areasRes.content
      else if (Array.isArray(areasRes?.data?.content)) areaData = areasRes.data.content
      else if (Array.isArray(areasRes?.data)) areaData = areasRes.data

      let topData = []
      if (Array.isArray(topRes)) topData = topRes
      else if (Array.isArray(topRes?.data)) topData = topRes.data

      setAreas(areaData)
      setTopRated(topData)
    } catch (err) {
      console.error('Failed to fetch areas:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchNearbyAreas = async () => {
    try {
      setNearbyLoading(true)
      const res = await api.get(
        `/areas/nearby?latitude=${userLocation.latitude}&longitude=${userLocation.longitude}&radiusKm=50`
      )

      let nearbyData = []
      if (Array.isArray(res)) nearbyData = res
      else if (Array.isArray(res?.data)) nearbyData = res.data

      // Sort by distance (closest first)
      nearbyData = nearbyData
        .map((area) => ({
          ...area,
          distance: calculateDistance(
            userLocation.latitude,
            userLocation.longitude,
            area.coordinates?.latitude,
            area.coordinates?.longitude
          ),
        }))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 4) // Show only 4 nearest

      setNearbyAreas(nearbyData)
    } catch (err) {
      console.error('Failed to fetch nearby areas:', err)
    } finally {
      setNearbyLoading(false)
    }
  }

  // Haversine formula to calculate distance between two points
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return Infinity

    const R = 6371 // Earth's radius in km
    const dLat = toRad(lat2 - lat1)
    const dLon = toRad(lon2 - lon1)
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  const toRad = (deg) => deg * (Math.PI / 180)

  const formatDistance = (km) => {
    if (km < 1) return `${Math.round(km * 1000)}m away`
    if (km < 10) return `${km.toFixed(1)} km away`
    return `${Math.round(km)} km away`
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse bg-gray-200 rounded-3xl h-64 mb-12" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 rounded-2xl h-48 mb-3" />
              <div className="bg-gray-200 rounded-lg h-4 w-3/4 mb-2" />
              <div className="bg-gray-200 rounded-lg h-3 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 rounded-3xl p-8 sm:p-12 mb-12 mt-4">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Trusted by thousands
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
            Know your neighborhood
            <span className="block text-blue-200">before you move in</span>
          </h1>
          <p className="text-blue-100 text-lg mb-8 max-w-lg">
            Real reviews, complaints, and insights from actual residents. Make informed decisions about where to live.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/search"
              className="inline-flex items-center justify-center gap-2 bg-white text-blue-600 px-6 py-3 rounded-xl font-bold hover:shadow-lg transition text-sm"
            >
              🔍 Explore Areas
            </Link>
            {!isAuthenticated && (
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 bg-white/20 backdrop-blur-sm text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/30 transition text-sm border border-white/20"
              >
                Join Community →
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* 📍 Areas Near You */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">📍 Areas Near You</h2>
            <p className="text-sm text-gray-500 mt-1">
              {locationStatus === 'success'
                ? 'Neighborhoods closest to your location'
                : 'Allow location access to see nearby areas'}
            </p>
          </div>
          {locationStatus === 'success' && nearbyAreas.length > 0 && (
            <Link
              to="/search"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition"
            >
              View All →
            </Link>
          )}
        </div>

        {/* Location Loading */}
        {locationStatus === 'loading' && (
          <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
            <span className="animate-spin inline-block w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full mb-3" />
            <p className="font-semibold text-gray-600">Detecting your location...</p>
            <p className="text-sm text-gray-400 mt-1">Please allow location access</p>
          </div>
        )}

        {/* Location Denied */}
        {locationStatus === 'denied' && (
          <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
            <span className="text-4xl block mb-3">📍</span>
            <p className="font-semibold text-gray-600">Location access denied</p>
            <p className="text-sm text-gray-400 mt-1 mb-4">
              Enable location to see areas near you
            </p>
            <button
              onClick={requestLocation}
              className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-blue-100 transition border border-blue-200"
            >
              📍 Allow Location Access
            </button>
          </div>
        )}

        {/* Location Error */}
        {locationStatus === 'error' && (
          <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
            <span className="text-4xl block mb-3">⚠️</span>
            <p className="font-semibold text-gray-600">Could not detect location</p>
            <p className="text-sm text-gray-400 mt-1 mb-4">
              Check your browser settings and try again
            </p>
            <button
              onClick={requestLocation}
              className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-blue-100 transition border border-blue-200"
            >
              🔄 Try Again
            </button>
          </div>
        )}

        {/* Nearby Areas Loading */}
        {locationStatus === 'success' && nearbyLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 rounded-2xl h-48 mb-3" />
                <div className="bg-gray-200 rounded-lg h-4 w-3/4 mb-2" />
                <div className="bg-gray-200 rounded-lg h-3 w-1/2" />
              </div>
            ))}
          </div>
        )}

        {/* Nearby Areas Found */}
        {locationStatus === 'success' && !nearbyLoading && nearbyAreas.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {nearbyAreas.map((area) => (
              <div key={area.id} className="relative">
                <AreaCard area={area} />
                {/* Distance Badge */}
                {area.distance != null && area.distance !== Infinity && (
                  <div className="absolute top-3 left-3 z-10 bg-blue-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-md">
                    📍 {formatDistance(area.distance)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* No Nearby Areas */}
        {locationStatus === 'success' && !nearbyLoading && nearbyAreas.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
            <span className="text-4xl block mb-3">🗺️</span>
            <p className="font-semibold text-gray-600">No areas found nearby</p>
            <p className="text-sm text-gray-400 mt-1">
              We're expanding! Check back soon or browse all areas below.
            </p>
          </div>
        )}
      </section>

      {/* ⭐ Top Rated */}
      {topRated.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">⭐ Top Rated Areas</h2>
              <p className="text-sm text-gray-500 mt-1">
                Highest rated neighborhoods by residents
              </p>
            </div>
            <Link
              to="/search"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition"
            >
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {topRated.slice(0, 4).map((area) => (
              <AreaCard key={area.id} area={area} />
            ))}
          </div>
        </section>
      )}

      {/* 🏘️ Browse All Areas */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">🏘️ Browse Areas</h2>
            <p className="text-sm text-gray-500 mt-1">
              Discover neighborhoods across the country
            </p>
          </div>
        </div>

        {areas.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <span className="text-4xl block mb-3">🗺️</span>
            <p className="font-semibold text-gray-600">No areas found</p>
            <p className="text-sm text-gray-400 mt-1">Check back later for new areas</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {areas.map((area) => (
              <AreaCard key={area.id} area={area} />
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      {!isAuthenticated && (
        <section className="mb-12">
          <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-3xl p-8 sm:p-12 text-center">
            <h3 className="text-2xl font-bold text-white mb-3">
              Have something to share?
            </h3>
            <p className="text-gray-400 mb-6 max-w-md mx-auto">
              Write reviews, report issues, and help your community make better decisions
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 bg-white text-gray-900 px-6 py-3 rounded-xl font-bold hover:shadow-lg transition text-sm"
            >
              Get Started — It's Free
            </Link>
          </div>
        </section>
      )}
    </div>
  )
}

export default Home