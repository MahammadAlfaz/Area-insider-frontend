import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { uploadImages } from '../../services/uploadService'
import ImageUpload from '../../components/common/ImageUpload'
import toast from 'react-hot-toast'

const AddReview = () => {
  const { areaId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [images, setImages] = useState([])
  const [areaName, setAreaName] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'GENERAL',
  })

  const CATEGORIES = [
    { value: 'GENERAL', label: '📝 General' },
    { value: 'SAFETY', label: '🛡️ Safety' },
    { value: 'INFRASTRUCTURE', label: '🏗️ Infrastructure' },
    { value: 'AMENITIES', label: '🏪 Amenities' },
    { value: 'TRANSPORT', label: '🚌 Transport' },
    { value: 'ENVIRONMENT', label: '🌿 Environment' },
    { value: 'COMMUNITY', label: '👥 Community' },
  ]

  useEffect(() => {
    fetchAreaName()
  }, [areaId])

  const fetchAreaName = async () => {
    try {
      const res = await api.get(`/areas/${areaId}`)
      setAreaName(res?.data?.name || res?.name || '')
    } catch (err) {
      console.error(err)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (rating === 0) {
      toast.error('Please select a rating')
      return
    }
    if (!formData.title.trim()) {
      toast.error('Please add a title')
      return
    }

    setLoading(true)
    try {
      // Step 1: Upload images first
      let photoUrls = []
      const filesToUpload = images.filter(img => img.file).map(img => img.file)

      if (filesToUpload.length > 0) {
        toast.loading('Uploading images...', { id: 'upload' })
        photoUrls = await uploadImages(filesToUpload, 'reviews')
        toast.dismiss('upload')
      }

      // Step 2: Submit review with image URLs
      await api.post('/reviews', {
        areaId: areaId,
        title: formData.title,
        description: formData.description,
        category: formData.category,
        rating,
        photos: photoUrls,
      })

      toast.success('Review submitted successfully! 🎉')
      navigate(`/area/${areaId}`)
    } catch (err) {
      toast.dismiss('upload')
      toast.error(err?.message || 'Failed to submit review')
    } finally {
      setLoading(false)
    }
  }

  const ratingLabels = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent']
  const ratingColors = ['', 'text-red-500', 'text-orange-500', 'text-yellow-500', 'text-green-500', 'text-emerald-500']

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <button onClick={() => navigate(`/area/${areaId}`)}
          className="text-sm text-gray-500 hover:text-gray-700 mb-3 flex items-center gap-1 transition">
          ← Back to area
        </button>
        <h1 className="text-2xl font-bold text-gray-900">⭐ Write a Review</h1>
        {areaName && (
          <p className="text-gray-500 text-sm mt-1">
            Sharing your experience about <span className="font-semibold text-gray-700">{areaName}</span>
          </p>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Star Rating */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-3">Your Rating *</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="text-4xl transition-all duration-150 hover:scale-125 focus:outline-none"
                >
                  <span className={`${
                    star <= (hoverRating || rating)
                      ? 'text-yellow-400 drop-shadow-sm'
                      : 'text-gray-200'
                  }`}>
                    ★
                  </span>
                </button>
              ))}
              {(hoverRating || rating) > 0 && (
                <span className={`ml-3 text-sm font-bold ${ratingColors[hoverRating || rating]}`}>
                  {ratingLabels[hoverRating || rating]}
                </span>
              )}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-2">Category</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, category: cat.value })}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                    formData.category === cat.value
                      ? 'bg-blue-50 border-blue-300 text-blue-700 ring-2 ring-blue-500/20'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Title *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Great neighborhood for families"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition text-sm"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Your Review *</label>
            <textarea
              required
              rows={5}
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              placeholder="Share details about safety, amenities, transport, environment, community vibe..."
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition text-sm resize-none"
            />
            <p className="text-xs text-gray-400 mt-1 text-right">
              {formData.description.length} characters
            </p>
          </div>

          {/* Image Upload */}
          <ImageUpload
            images={images}
            setImages={setImages}
            maxImages={5}
            label="Add Photos (optional)"
          />

          {/* Submit */}
          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 sm:flex-none bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-xl font-semibold text-sm hover:shadow-lg transition-all disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  Submitting...
                </span>
              ) : (
                '⭐ Submit Review'
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/area/${areaId}`)}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-semibold text-sm transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddReview