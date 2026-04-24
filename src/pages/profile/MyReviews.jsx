import React, { useState, useEffect } from 'react'
import api from '../../services/api'
import ReviewCard from '../../components/area/ReviewCard'

const MyReviews = () => {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMyReviews()
  }, [])

  const fetchMyReviews = async () => {
    try {
      const response = await api.get('/reviews/my-reviews?page=0&size=50')
      let data = []
      if (Array.isArray(response)) data = response
      else if (Array.isArray(response?.content)) data = response.content
      else if (Array.isArray(response?.data?.content)) data = response.data.content
      else if (Array.isArray(response?.data)) data = response.data
      setReviews(data)
    } catch (err) {
      console.error('Failed to fetch reviews:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">⭐ My Reviews</h1>
        <p className="text-gray-500 text-sm mt-1">Reviews you've written about different areas</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse bg-gray-200 rounded-2xl h-40" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-white rounded-2xl border p-12 text-center">
          <span className="text-5xl block mb-3">⭐</span>
          <p className="font-semibold text-gray-600 text-lg">No reviews yet</p>
          <p className="text-gray-400 mt-1">Start reviewing areas you've lived in or visited</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map(review => (
            <ReviewCard key={review.id} review={review} onUpdate={fetchMyReviews} />
          ))}
        </div>
      )}
    </div>
  )
}

export default MyReviews