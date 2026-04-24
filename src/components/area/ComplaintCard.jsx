import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'
import ImageGallery from '../common/ImageGallery'

const STATUS_MAP = {
  PENDING: { label: 'Pending', color: 'bg-yellow-100 text-yellow-700', icon: '⏳' },
  IN_PROGRESS: { label: 'In Progress', color: 'bg-blue-100 text-blue-700', icon: '🔄' },
  RESOLVED: { label: 'Resolved', color: 'bg-green-100 text-green-700', icon: '✅' },
  REJECTED: { label: 'Rejected', color: 'bg-red-100 text-red-700', icon: '❌' },
  CLOSED: { label: 'Closed', color: 'bg-gray-100 text-gray-700', icon: '🔒' },
}

const SEVERITY_MAP = {
  LOW: { label: 'Low', color: 'bg-green-50 text-green-600 border-green-200' },
  MEDIUM: { label: 'Medium', color: 'bg-yellow-50 text-yellow-600 border-yellow-200' },
  HIGH: { label: 'High', color: 'bg-orange-50 text-orange-600 border-orange-200' },
  CRITICAL: { label: 'Critical', color: 'bg-red-50 text-red-600 border-red-200' },
}

const ComplaintCard = ({ complaint, onUpdate }) => {
  const { user } = useAuth()
  const [showFull, setShowFull] = useState(false)
  const isOwner = user?.id === complaint?.userId || user?.id === complaint?.user?.id

  const status = STATUS_MAP[complaint?.status] || STATUS_MAP.PENDING
  const severity = SEVERITY_MAP[complaint?.severity] || SEVERITY_MAP.MEDIUM
  const photos = complaint?.photos || complaint?.images || complaint?.photoUrls || []
  const isLong = complaint?.description?.length > 200

  const handleDelete = async () => {
    if (!window.confirm('Delete this complaint?')) return
    try {
      await api.delete(`/complaints/${complaint.id}`)
      toast.success('Complaint deleted')
      onUpdate?.()
    } catch (err) {
      toast.error('Failed to delete')
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-sm transition">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-[10px] px-2.5 py-1 rounded-lg font-bold ${status.color}`}>
            {status.icon} {status.label}
          </span>
          <span className={`text-[10px] px-2.5 py-1 rounded-lg font-bold border ${severity.color}`}>
            {severity.label}
          </span>
          {complaint?.category && (
            <span className="text-[10px] bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg font-semibold">
              {complaint.category.replace(/_/g, ' ')}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-400">
            {complaint?.createdAt && new Date(complaint.createdAt).toLocaleDateString('en-IN', {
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
      <h4 className="font-bold text-gray-800 mb-1">{complaint?.title}</h4>

      {/* Description */}
      <p className="text-sm text-gray-600 leading-relaxed">
        {showFull ? complaint?.description : complaint?.description?.slice(0, 200)}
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

      {/* Location */}
      {(complaint?.address || complaint?.landmark) && (
        <div className="mt-3 pt-3 border-t border-gray-50 flex items-center gap-3 text-xs text-gray-400">
          {complaint?.address && <span>📍 {complaint.address}</span>}
          {complaint?.landmark && <span>🏛️ Near {complaint.landmark}</span>}
        </div>
      )}

      {/* Area (for My Complaints page) */}
      {complaint?.areaName && (
        <div className="mt-2">
          <span className="text-xs text-gray-400">🏘️ {complaint.areaName}</span>
        </div>
      )}
    </div>
  )
}

export default ComplaintCard