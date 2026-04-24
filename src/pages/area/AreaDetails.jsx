import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import ReviewCard from '../../components/area/ReviewCard'
import ComplaintCard from '../../components/area/ComplaintCard'
import ListingCard from '../../components/area/ListingCard'
import AreaMap from '../../components/map/AreaMap'
import MarkerMap from '../../components/map/MarkerMap'

const AreaDetails = () => {
  const { areaId } = useParams()
  const { isAuthenticated } = useAuth()
  const [area, setArea] = useState(null)
  const [reviews, setReviews] = useState([])
  const [complaints, setComplaints] = useState([])
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('reviews')
  const [showMap, setShowMap] = useState(false)

  useEffect(() => {
    fetchAreaData()
  }, [areaId])

  const fetchAreaData = async () => {
    try {
      setLoading(true)
      const [areaRes, reviewsRes, complaintsRes, listingsRes] = await Promise.all([
        api.get(`/areas/${areaId}`),
        api.get(`/reviews/area/${areaId}?page=0&size=20`),
        api.get(`/complaints/area/${areaId}?page=0&size=20`),
        api.get(`/listings/area/${areaId}?page=0&size=20`).catch(() => ({ data: [] })),
      ])

      setArea(areaRes?.data || areaRes)

      let revData = []
      if (Array.isArray(reviewsRes)) revData = reviewsRes
      else if (Array.isArray(reviewsRes?.content)) revData = reviewsRes.content
      else if (Array.isArray(reviewsRes?.data?.content)) revData = reviewsRes.data.content
      else if (Array.isArray(reviewsRes?.data)) revData = reviewsRes.data

      let compData = []
      if (Array.isArray(complaintsRes)) compData = complaintsRes
      else if (Array.isArray(complaintsRes?.content)) compData = complaintsRes.content
      else if (Array.isArray(complaintsRes?.data?.content)) compData = complaintsRes.data.content
      else if (Array.isArray(complaintsRes?.data)) compData = complaintsRes.data

      let listData = []
      if (Array.isArray(listingsRes)) listData = listingsRes
      else if (Array.isArray(listingsRes?.content)) listData = listingsRes.content
      else if (Array.isArray(listingsRes?.data?.content)) listData = listingsRes.data.content
      else if (Array.isArray(listingsRes?.data)) listData = listingsRes.data

      setReviews(revData)
      setComplaints(compData)
      setListings(listData)
    } catch (err) {
      console.error('Failed to load area:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="bg-gray-200 rounded-3xl h-64 mb-6" />
          <div className="bg-gray-200 rounded-xl h-8 w-1/3 mb-3" />
          <div className="bg-gray-200 rounded-xl h-4 w-1/2 mb-6" />
        </div>
      </div>
    )
  }

  if (!area) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <span className="text-5xl block mb-4">😕</span>
        <h2 className="text-2xl font-bold text-gray-800">Area not found</h2>
        <p className="text-gray-500 mt-2">This area might have been removed</p>
        <Link to="/" className="inline-block mt-6 text-blue-600 font-semibold">
          ← Back to Home
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">

      {/* Hero Section with Map Toggle */}
      <div className="relative overflow-hidden rounded-3xl h-64 sm:h-80 mb-8">
        {showMap ? (
          /* MAP VIEW */
          <div className="w-full h-full">
            <AreaMap
              center={area.coordinates}
              zoom={14}
              className="h-full w-full"
            />
          </div>
        ) : (
          /* IMAGE VIEW */
          <>
            {area.imageUrl ? (
              <img src={area.imageUrl} alt={area.name}
                className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                <span className="text-8xl opacity-30">🏘️</span>
              </div>
            )}
          </>
        )}

        {/* Overlay Info */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />
        <div className="absolute bottom-0 left-0 p-6 sm:p-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-1">{area.name}</h1>
          <p className="text-white/80 text-lg">{area.city}, {area.state}</p>
          {area.overallRating > 0 && (
            <div className="flex items-center gap-2 mt-3">
              <span className="bg-yellow-400 text-yellow-900 px-2.5 py-1 rounded-lg text-sm font-bold">
                ★ {area.overallRating?.toFixed(1)}
              </span>
              <span className="text-white/70 text-sm">{area.totalReviews} reviews</span>
            </div>
          )}
        </div>

        {/* Map Toggle Button */}
        <button
          onClick={() => setShowMap(!showMap)}
          className="absolute top-4 right-4 z-[1000] bg-white/90 backdrop-blur-sm px-4 py-2 rounded-xl shadow-lg text-sm font-semibold hover:bg-white transition flex items-center gap-2"
        >
          {showMap ? (
            <><span>🖼️</span> Show Photo</>
          ) : (
            <><span>🗺️</span> Show Map</>
          )}
        </button>
      </div>

      {/* Description */}
      {area.description && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
          <p className="text-gray-600 leading-relaxed">{area.description}</p>
        </div>
      )}

      {/* 🗺️ FULL MAP with Complaints & Listings */}
      {area.coordinates?.latitude && area.coordinates?.longitude && (
        <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              🗺️ Area Map
              <span className="text-xs font-normal text-gray-400">
                Complaints & Listings
              </span>
            </h3>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-1">🚨 Complaints</span>
              <span className="flex items-center gap-1">🏠 Listings</span>
            </div>
          </div>

          <div className="h-[400px] rounded-xl overflow-hidden">
            <MarkerMap
              center={area.coordinates}
              complaints={complaints}
              listings={listings}
              zoom={14}
            />
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {isAuthenticated && (
        <div className="flex flex-wrap gap-3 mb-8">
          <Link to={`/area/${areaId}/add-review`}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:shadow-lg transition">
            ⭐ Write Review
          </Link>
          <Link to={`/area/${areaId}/add-complaint`}
            className="inline-flex items-center gap-2 bg-red-50 text-red-600 border border-red-200 px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-red-100 transition">
            📢 Report Issue
          </Link>
          <Link to={`/area/${areaId}/add-listing`}
            className="inline-flex items-center gap-2 bg-green-50 text-green-600 border border-green-200 px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-green-100 transition">
            🏠 Add Listing
          </Link>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100 w-fit mb-6">
        {[
          { id: 'reviews', label: 'Reviews', count: reviews.length, icon: '⭐' },
          { id: 'complaints', label: 'Complaints', count: complaints.length, icon: '📢' },
          { id: 'listings', label: 'Listings', count: listings.length, icon: '🏠' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-gray-900 text-white shadow-md'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${
              activeTab === tab.id ? 'bg-white/20' : 'bg-gray-100'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="space-y-4">
        {activeTab === 'reviews' && (
          reviews.length === 0 ? (
            <div className="bg-white rounded-2xl border p-12 text-center">
              <span className="text-4xl block mb-3">⭐</span>
              <p className="font-semibold text-gray-600">No reviews yet</p>
              <p className="text-sm text-gray-400 mt-1">Be the first to review this area</p>
            </div>
          ) : (
            reviews.map((review) => (
              <ReviewCard key={review.id} review={review} onUpdate={fetchAreaData} />
            ))
          )
        )}

        {activeTab === 'complaints' && (
          complaints.length === 0 ? (
            <div className="bg-white rounded-2xl border p-12 text-center">
              <span className="text-4xl block mb-3">🎉</span>
              <p className="font-semibold text-gray-600">No complaints</p>
              <p className="text-sm text-gray-400 mt-1">This area looks clean!</p>
            </div>
          ) : (
            complaints.map((complaint) => (
              <ComplaintCard key={complaint.id} complaint={complaint} onUpdate={fetchAreaData} />
            ))
          )
        )}

        {activeTab === 'listings' && (
          listings.length === 0 ? (
            <div className="bg-white rounded-2xl border p-12 text-center">
              <span className="text-4xl block mb-3">🏠</span>
              <p className="font-semibold text-gray-600">No listings</p>
              <p className="text-sm text-gray-400 mt-1">No properties listed yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          )
        )}
      </div>
    </div>
  )
}

export default AreaDetails