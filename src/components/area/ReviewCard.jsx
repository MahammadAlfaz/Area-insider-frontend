import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'
import ImageGallery from '../common/ImageGallery'
import Avatar from '../common/Avatar'

const ReviewCard = ({ review, onUpdate }) => {
  const { user } = useAuth()
  const [showFull, setShowFull] = useState(false)
  const isOwner = user?.id === review?.userId || user?.id === review?.user?.id
  const isLong = review?.description?.length > 200

  const handleDelete = async () => {
    if (!window.confirm('Delete this review?')) return
    try {
      await api.delete(`/reviews/${review.id}`)
      toast.success('Review deleted')
      onUpdate?.()
    } catch (err) {
      toast.error('Failed to delete')
    }
  }

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={i < rating ? 'text-yellow-400' : 'text-gray-200'}>★</span>
    ))
  }

  const userName = review?.user?.fullName || review?.userName || 'Anonymous'
  const userImage = review?.user?.profileImage || review?.userProfileImage
  const photos = review?.photos || review?.images || review?.photoUrls || []

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-sm transition">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <Avatar src={userImage} name={userName} size="sm" />
          <div>
            <p className="font-semibold text-gray-800 text-sm">{userName}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="flex text-sm">{renderStars(review?.rating)}</div>
              {review?.category && (
                <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md font-semibold">
                  {review.category}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-400">
            {review?.createdAt && new Date(review.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'short', year: 'numeric'
            })}
          </span>
          {isOwner && (
            <button onClick={handleDelete}
              className="text-xs text-red-400 hover:text-red-600 hover:bg-red-50 px-2 py-1 rounded-lg transition">
              🗑️
            </button>
          )}
        </div>
      </div>

      {/* Title */}
      {review?.title && (
        <h4 className="font-bold text-gray-800 mb-1">{review.title}</h4>
      )}

      {/* Description */}
      <p className="text-sm text-gray-600 leading-relaxed">
        {showFull ? review?.description : review?.description?.slice(0, 200)}
        {isLong && !showFull && '...'}
      </p>
      {isLong && (
        <button onClick={() => setShowFull(!showFull)}
          className="text-xs text-blue-600 font-semibold mt-1 hover:text-blue-700">
          {showFull ? 'Show less' : 'Read more'}
        </button>
      )}

      {/* Photos */}
      {photos.length > 0 && (
        <div className="mt-3">
          <ImageGallery images={photos} />
        </div>
      )}

      {/* Area name (for My Reviews page) */}
      {review?.areaName && (
        <div className="mt-3 pt-3 border-t border-gray-50">
          <span className="text-xs text-gray-400">📍 {review.areaName}</span>
        </div>
      )}
    </div>
  )
}

export default ReviewCard