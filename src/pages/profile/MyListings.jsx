import React, { useState, useEffect } from 'react'
import api from '../../services/api'
import ListingCard from '../../components/area/ListingCard'

const MyListings = () => {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMyListings()
  }, [])

  const fetchMyListings = async () => {
    try {
      const response = await api.get('/listings/my-listings?page=0&size=50')
      let data = []
      if (Array.isArray(response)) data = response
      else if (Array.isArray(response?.content)) data = response.content
      else if (Array.isArray(response?.data?.content)) data = response.data.content
      else if (Array.isArray(response?.data)) data = response.data
      setListings(data)
    } catch (err) {
      console.error('Failed to fetch listings:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">🏠 My Listings</h1>
        <p className="text-gray-500 text-sm mt-1">Properties and services you've listed</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse bg-gray-200 rounded-2xl h-48" />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="bg-white rounded-2xl border p-12 text-center">
          <span className="text-5xl block mb-3">🏠</span>
          <p className="font-semibold text-gray-600 text-lg">No listings</p>
          <p className="text-gray-400 mt-1">You haven't created any listings yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {listings.map(listing => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  )
}

export default MyListings