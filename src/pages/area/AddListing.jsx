import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { uploadImages } from '../../services/uploadService'
import ImageUpload from '../../components/common/ImageUpload'
import LocationPicker from '../../components/map/LocationPicker'
import toast from 'react-hot-toast'

const LISTING_TYPES = [
  { value: 'RENT', label: '🏠 For Rent' },
  { value: 'SALE', label: '🏡 For Sale' },
  { value: 'PG', label: '🛏️ PG / Hostel' },
  { value: 'COMMERCIAL', label: '🏢 Commercial' },
  { value: 'FLATMATE', label: '👥 Flatmate Wanted' },
]

const PROPERTY_TYPES = [
  { value: 'ONE_BHK', label: '1 BHK' },
  { value: 'TWO_BHK', label: '2 BHK' },
  { value: 'THREE_BHK', label: '3 BHK' },
  { value: 'FOUR_PLUS_BHK', label: '4+ BHK' },
  { value: 'STUDIO', label: 'Studio' },
  { value: 'VILLA', label: 'Villa' },
  { value: 'PLOT', label: 'Plot' },
  { value: 'SHOP', label: 'Shop' },
  { value: 'OFFICE', label: 'Office' },
]

const FURNISHING = [
  { value: 'FURNISHED', label: '🪑 Furnished' },
  { value: 'SEMI_FURNISHED', label: '🛋️ Semi-Furnished' },
  { value: 'UNFURNISHED', label: '📦 Unfurnished' },
]

const AddListing = () => {
  const { areaId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [images, setImages] = useState([])
  const [areaName, setAreaName] = useState('')
  const [location, setLocation] = useState(null)
  const [areaCenter, setAreaCenter] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    listingType: '',
    propertyType: '',
    furnishing: '',
    price: '',
    deposit: '',
    area: '',
    address: '',
    contactPhone: '',
    contactName: '',
    amenities: [],
  })

  const AMENITIES = [
    'Parking', 'Lift', 'Power Backup', 'Water Supply', 'Security',
    'Gym', 'Swimming Pool', 'Garden', 'Wifi', 'AC', 'Geyser',
    'Balcony', 'Pet Friendly', 'Visitor Parking'
  ]

  useEffect(() => {
    fetchAreaName()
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

  const toggleAmenity = (amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.listingType) { toast.error('Select listing type'); return }
    if (!formData.title.trim()) { toast.error('Add a title'); return }

    setLoading(true)
    try {
      // Step 1: Upload images
      let photoUrls = []
      const filesToUpload = images.filter(img => img.file).map(img => img.file)

      if (filesToUpload.length > 0) {
        toast.loading('Uploading property photos...', { id: 'upload' })
        photoUrls = await uploadImages(filesToUpload, 'listings')
        toast.dismiss('upload')
      }

      // Step 2: Submit listing
      await api.post('/listings', {
        areaId: areaId,
        title: formData.title,
        description: formData.description,
        listingType: formData.listingType,
        propertyType: formData.propertyType,
        furnishing: formData.furnishing,
        price: formData.price ? parseFloat(formData.price) : null,
        deposit: formData.deposit ? parseFloat(formData.deposit) : null,
        areaSqft: formData.area ? parseFloat(formData.area) : null,
        address: formData.address,
        latitude: location?.latitude || null,
        longitude: location?.longitude || null,
        contactPhone: formData.contactPhone,
        contactName: formData.contactName,
        amenities: formData.amenities,
        photos: photoUrls,
      })

      toast.success('Listing created successfully! 🏠')
      navigate(`/area/${areaId}`)
    } catch (err) {
      toast.dismiss('upload')
      toast.error(err?.message || 'Failed to create listing')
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
        <h1 className="text-2xl font-bold text-gray-900">🏠 Create a Listing</h1>
        {areaName && (
          <p className="text-gray-500 text-sm mt-1">
            Listing property in <span className="font-semibold text-gray-700">{areaName}</span>
          </p>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Listing Type */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-2">Listing Type *</label>
            <div className="flex flex-wrap gap-2">
              {LISTING_TYPES.map(type => (
                <button key={type.value} type="button"
                  onClick={() => setFormData({ ...formData, listingType: type.value })}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition ${
                    formData.listingType === type.value
                      ? 'bg-green-50 border-green-300 text-green-700 ring-2 ring-green-500/20'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}>
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Property Type */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-2">Property Type</label>
            <div className="flex flex-wrap gap-2">
              {PROPERTY_TYPES.map(type => (
                <button key={type.value} type="button"
                  onClick={() => setFormData({ ...formData, propertyType: type.value })}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                    formData.propertyType === type.value
                      ? 'bg-blue-50 border-blue-300 text-blue-700 ring-2 ring-blue-500/20'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}>
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Title *</label>
            <input type="text" required value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Spacious 2BHK near Metro Station"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition text-sm" />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Description</label>
            <textarea rows={4} value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe the property — rooms, floor, facing, nearby facilities..."
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition text-sm resize-none" />
          </div>

          {/* Price & Deposit */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Price (₹) *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
                <input type="number" value={formData.price}
                  onChange={e => setFormData({ ...formData, price: e.target.value })}
                  placeholder="15000"
                  className="w-full pl-8 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Deposit (₹)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
                <input type="number" value={formData.deposit}
                  onChange={e => setFormData({ ...formData, deposit: e.target.value })}
                  placeholder="50000"
                  className="w-full pl-8 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Area (sq.ft)</label>
              <input type="number" value={formData.area}
                onChange={e => setFormData({ ...formData, area: e.target.value })}
                placeholder="850"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition text-sm" />
            </div>
          </div>

          {/* Furnishing */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-2">Furnishing</label>
            <div className="flex gap-2">
              {FURNISHING.map(f => (
                <button key={f.value} type="button"
                  onClick={() => setFormData({ ...formData, furnishing: f.value })}
                  className={`flex-1 px-3 py-2.5 rounded-xl text-xs font-semibold border transition text-center ${
                    formData.furnishing === f.value
                      ? 'bg-purple-50 border-purple-300 text-purple-700 ring-2 ring-purple-500/20'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Amenities */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-2">
              Amenities <span className="text-gray-400 font-normal">({formData.amenities.length} selected)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {AMENITIES.map(amenity => (
                <button key={amenity} type="button"
                  onClick={() => toggleAmenity(amenity)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                    formData.amenities.includes(amenity)
                      ? 'bg-green-50 border-green-300 text-green-700'
                      : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100'
                  }`}>
                  {formData.amenities.includes(amenity) ? '✓ ' : ''}{amenity}
                </button>
              ))}
            </div>
          </div>

          {/* Address & Contact */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Property Address</label>
            <input type="text" value={formData.address}
              onChange={e => setFormData({ ...formData, address: e.target.value })}
              placeholder="Floor, Building, Street"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition text-sm" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Contact Name *</label>
              <input type="text" value={formData.contactName}
                onChange={e => setFormData({ ...formData, contactName: e.target.value })}
                placeholder="Your name"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Contact Phone *</label>
              <input type="tel" value={formData.contactPhone}
                onChange={e => setFormData({ ...formData, contactPhone: e.target.value })}
                placeholder="9876543210"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition text-sm" />
            </div>
          </div>

          {/* Location Picker Map */}
          <LocationPicker
            center={areaCenter}
            value={location}
            onChange={setLocation}
            label="📍 Pin Property Location on Map"
          />

          {/* Image Upload */}
          <ImageUpload
            images={images}
            setImages={setImages}
            maxImages={10}
            label="Property Photos"
          />

          <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-xs text-green-700 flex items-start gap-2">
            <span className="text-base">💡</span>
            <span>Adding photos and pinning the exact location helps potential tenants/buyers find your property easily.</span>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button type="submit" disabled={loading}
              className="flex-1 sm:flex-none bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-3 rounded-xl font-semibold text-sm hover:shadow-lg transition-all disabled:opacity-50">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  Creating...
                </span>
              ) : (
                '🏠 Create Listing'
              )}
            </button>
            <button type="button" onClick={() => navigate(`/area/${areaId}`)}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-semibold text-sm transition">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddListing