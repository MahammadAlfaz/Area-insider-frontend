import React, { useState, useEffect, useRef } from 'react'  // ← Add useRef
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { uploadImages } from '../../services/uploadService'
import ImageUpload from '../../components/common/ImageUpload'
import LocationPicker from '../../components/map/LocationPicker'
import toast from 'react-hot-toast'

const CATEGORIES = [
  { value: 'ROAD', label: '🛣️ Road / Pothole' },
  { value: 'WATER_SUPPLY', label: '💧 Water Supply' },
  { value: 'ELECTRICITY', label: '⚡ Electricity' },
  { value: 'SEWAGE', label: '🚰 Sewage / Drainage' },
  { value: 'GARBAGE', label: '🗑️ Garbage' },
  { value: 'NOISE', label: '🔊 Noise Pollution' },
  { value: 'SAFETY', label: '🛡️ Safety / Crime' },
  { value: 'PUBLIC_PROPERTY', label: '🏛️ Public Property' },
  { value: 'STREET_LIGHT', label: '💡 Street Light' },
  { value: 'ENCROACHMENT', label: '🚧 Encroachment' },
  { value: 'POLLUTION', label: '🏭 Pollution' },
  { value: 'OTHER', label: '📋 Other' },
]

const SEVERITY = [
  { value: 'LOW', label: 'Low', emoji: '🟢', desc: 'Minor inconvenience', color: 'bg-green-50 border-green-300 text-green-700' },
  { value: 'MEDIUM', label: 'Medium', emoji: '🟡', desc: 'Noticeable issue', color: 'bg-yellow-50 border-yellow-300 text-yellow-700' },
  { value: 'HIGH', label: 'High', emoji: '🟠', desc: 'Serious problem', color: 'bg-orange-50 border-orange-300 text-orange-700' },
  { value: 'CRITICAL', label: 'Critical', emoji: '🔴', desc: 'Urgent / Dangerous', color: 'bg-red-50 border-red-300 text-red-700' },
]

const AddComplaint = () => {
  const { areaId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [images, setImages] = useState([])
  const [areaName, setAreaName] = useState('')
  const [location, setLocation] = useState(null)
  const [areaCenter, setAreaCenter] = useState(null)
  const [locationStatus, setLocationStatus] = useState('idle')
  const locationRequested = useRef(false)  // ← Add this
  const [formData, setFormData] = useState({
    category: '',
    title: '',
    description: '',
    severity: 'MEDIUM',
    address: '',
    landmark: '',
  })

  useEffect(() => {
    fetchAreaName()

    // Only request location once
    if (!locationRequested.current) {
      locationRequested.current = true
      requestUserLocation()
    }
  }, [areaId])

  const fetchAreaName = async () => {
    try {
      const res = await api.get(`/areas/${areaId}`)
      const areaData = res?.data || res
      setAreaName(areaData?.name || '')
      setAreaCenter(areaData?.coordinates || null)
    } catch (err) {
      console.error(err)
    }
  }

  // Auto-request user's current location
  const requestUserLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('error')
      return
    }

    setLocationStatus('loading')

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }
        setLocation(userLocation)
        setLocationStatus('success')
        toast.success('📍 Location captured automatically!')
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationStatus('denied')
            toast('📍 Location access denied. You can pin manually on the map.', {
              icon: 'ℹ️',
              duration: 4000,
            })
            break
          case error.POSITION_UNAVAILABLE:
            setLocationStatus('error')
            toast.error('Location unavailable. Pin manually on the map.')
            break
          case error.TIMEOUT:
            setLocationStatus('error')
            toast.error('Location request timed out. Pin manually.')
            break
          default:
            setLocationStatus('error')
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.category) {
      toast.error('Please select a category')
      return
    }
    if (!formData.title.trim()) {
      toast.error('Please add a title')
      return
    }

    setLoading(true)
    try {
      // Step 1: Upload images
      let photoUrls = []
      const filesToUpload = images.filter(img => img.file).map(img => img.file)

      if (filesToUpload.length > 0) {
        toast.loading('Uploading evidence photos...', { id: 'upload' })
        photoUrls = await uploadImages(filesToUpload, 'complaints')
        toast.dismiss('upload')
      }

      // Step 2: Submit complaint
      await api.post('/complaints', {
        areaId: areaId,
        category: formData.category,
        title: formData.title,
        description: formData.description,
        severity: formData.severity,
        address: formData.address,
        landmark: formData.landmark,
        latitude: location?.latitude || null,
        longitude: location?.longitude || null,
        photos: photoUrls,
      })

      toast.success('Complaint reported successfully! 🚨')
      navigate(`/area/${areaId}`)
    } catch (err) {
      toast.dismiss('upload')
      toast.error(err?.message || 'Failed to report complaint')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <button onClick={() => navigate(`/area/${areaId}`)}
          className="text-sm text-gray-500 hover:text-gray-700 mb-3 flex items-center gap-1 transition">
          ← Back to area
        </button>
        <h1 className="text-2xl font-bold text-gray-900">🚨 Report an Issue</h1>
        {areaName && (
          <p className="text-gray-500 text-sm mt-1">
            Reporting a problem in <span className="font-semibold text-gray-700">{areaName}</span>
          </p>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Location Status Banner */}
          <div className={`rounded-xl p-3 text-xs flex items-center gap-2 ${
            locationStatus === 'loading'
              ? 'bg-blue-50 border border-blue-200 text-blue-700'
              : locationStatus === 'success'
              ? 'bg-green-50 border border-green-200 text-green-700'
              : locationStatus === 'denied'
              ? 'bg-yellow-50 border border-yellow-200 text-yellow-700'
              : locationStatus === 'error'
              ? 'bg-red-50 border border-red-200 text-red-700'
              : 'bg-gray-50 border border-gray-200 text-gray-600'
          }`}>
            {locationStatus === 'loading' && (
              <>
                <span className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full" />
                <span>Detecting your location...</span>
              </>
            )}
            {locationStatus === 'success' && (
              <>
                <span className="text-base">✅</span>
                <span>Location captured: {location?.latitude?.toFixed(4)}, {location?.longitude?.toFixed(4)}</span>
                <button type="button" onClick={requestUserLocation}
                  className="ml-auto text-green-600 font-semibold hover:text-green-800">
                  Refresh
                </button>
              </>
            )}
            {locationStatus === 'denied' && (
              <>
                <span className="text-base">⚠️</span>
                <span>Location access denied. Pin manually on the map below.</span>
                <button type="button" onClick={requestUserLocation}
                  className="ml-auto text-yellow-600 font-semibold hover:text-yellow-800">
                  Try Again
                </button>
              </>
            )}
            {locationStatus === 'error' && (
              <>
                <span className="text-base">❌</span>
                <span>Could not get location. Pin manually on the map below.</span>
                <button type="button" onClick={requestUserLocation}
                  className="ml-auto text-red-600 font-semibold hover:text-red-800">
                  Retry
                </button>
              </>
            )}
            {locationStatus === 'idle' && (
              <>
                <span className="text-base">📍</span>
                <span>Location will be captured when you allow access.</span>
              </>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-2">Issue Category *</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, category: cat.value })}
                  className={`px-3 py-2.5 rounded-xl text-xs font-semibold border transition text-left ${
                    formData.category === cat.value
                      ? 'bg-red-50 border-red-300 text-red-700 ring-2 ring-red-500/20'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Severity */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-2">Severity Level *</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SEVERITY.map(sev => (
                <button
                  key={sev.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, severity: sev.value })}
                  className={`px-3 py-3 rounded-xl text-center border transition ${
                    formData.severity === sev.value
                      ? `${sev.color} ring-2 ring-current/20`
                      : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  <span className="text-lg block">{sev.emoji}</span>
                  <span className="text-xs font-bold block mt-0.5">{sev.label}</span>
                  <span className="text-[10px] opacity-70 block">{sev.desc}</span>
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
              placeholder="e.g., Broken road near main market"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:bg-white transition text-sm"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Description *</label>
            <textarea
              required
              rows={4}
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe the issue in detail — what, where, how long, who's affected..."
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:bg-white transition text-sm resize-none"
            />
          </div>

          {/* Location Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Address / Street</label>
              <input
                type="text"
                value={formData.address}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
                placeholder="Exact street or location"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:bg-white transition text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Nearest Landmark</label>
              <input
                type="text"
                value={formData.landmark}
                onChange={e => setFormData({ ...formData, landmark: e.target.value })}
                placeholder="Near school, temple, etc."
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:bg-white transition text-sm"
              />
            </div>
          </div>

          {/* Location Picker Map */}
          <LocationPicker
            center={location || areaCenter}
            value={location}
            onChange={setLocation}
            label="📍 Pin Issue Location on Map"
          />

          {/* Image Upload */}
          <ImageUpload
            images={images}
            setImages={setImages}
            maxImages={5}
            label="Evidence Photos (recommended)"
          />

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700 flex items-start gap-2">
            <span className="text-base">💡</span>
            <span>Adding photos and pinning the exact location helps authorities understand and resolve issues faster.</span>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 sm:flex-none bg-gradient-to-r from-red-600 to-red-700 text-white px-8 py-3 rounded-xl font-semibold text-sm hover:shadow-lg transition-all disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  Reporting...
                </span>
              ) : (
                '🚨 Submit Report'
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

export default AddComplaint