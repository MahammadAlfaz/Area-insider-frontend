import React, { useState } from 'react'
import ImageGallery from '../common/ImageGallery'

const TYPE_COLORS = {
  RENT: 'bg-blue-100 text-blue-700',
  SALE: 'bg-green-100 text-green-700',
  PG: 'bg-purple-100 text-purple-700',
  COMMERCIAL: 'bg-orange-100 text-orange-700',
  FLATMATE: 'bg-pink-100 text-pink-700',
}

const ListingCard = ({ listing }) => {
  const [showContact, setShowContact] = useState(false)
  const photos = listing?.photos || listing?.images || listing?.photoUrls || []

  const formatPrice = (price) => {
    if (!price) return null
    if (price >= 10000000) return `₹${(price / 10000000).toFixed(1)} Cr`
    if (price >= 100000) return `₹${(price / 100000).toFixed(1)} L`
    if (price >= 1000) return `₹${(price / 1000).toFixed(1)}K`
    return `₹${price}`
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md transition-all group">
      {/* Image */}
      <div className="relative h-48 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
        {photos.length > 0 ? (
          <img
            src={typeof photos[0] === 'string' ? photos[0] : photos[0]?.url}
            alt={listing?.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-5xl opacity-30">🏠</span>
          </div>
        )}

        {/* Photo count badge */}
        {photos.length > 1 && (
          <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-lg backdrop-blur-sm">
            📸 {photos.length} photos
          </div>
        )}

        {/* Type Badge */}
        {listing?.listingType && (
          <div className={`absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-lg ${
            TYPE_COLORS[listing.listingType] || 'bg-gray-100 text-gray-700'
          }`}>
            {listing.listingType === 'RENT' ? 'For Rent' :
             listing.listingType === 'SALE' ? 'For Sale' :
             listing.listingType.replace(/_/g, ' ')}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Price */}
        {listing?.price && (
          <div className="text-xl font-bold text-gray-900 mb-1">
            {formatPrice(listing.price)}
            {listing.listingType === 'RENT' && (
              <span className="text-sm font-normal text-gray-400">/month</span>
            )}
          </div>
        )}

        <h3 className="font-semibold text-gray-800 text-sm line-clamp-1">{listing?.title}</h3>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mt-2">
          {listing?.propertyType && (
            <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md font-semibold">
              {listing.propertyType}
            </span>
          )}
          {listing?.furnishing && (
            <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md font-semibold">
              {listing.furnishing.replace(/_/g, ' ')}
            </span>
          )}
          {listing?.areaSqft && (
            <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md font-semibold">
              📐 {listing.areaSqft} sq.ft
            </span>
          )}
        </div>

        {/* Description */}
        {listing?.description && (
          <p className="text-xs text-gray-500 mt-2 line-clamp-2">{listing.description}</p>
        )}

        {/* Amenities */}
        {listing?.amenities?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {listing.amenities.slice(0, 4).map((a, i) => (
              <span key={i} className="text-[10px] text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded">
                {a}
              </span>
            ))}
            {listing.amenities.length > 4 && (
              <span className="text-[10px] text-gray-400">+{listing.amenities.length - 4}</span>
            )}
          </div>
        )}

        {/* Contact */}
        <div className="mt-3 pt-3 border-t border-gray-50">
          {showContact ? (
            <div className="space-y-1">
              {listing?.contactName && (
                <p className="text-xs text-gray-600">👤 {listing.contactName}</p>
              )}
              {listing?.contactPhone && (
                <a href={`tel:${listing.contactPhone}`}
                  className="text-xs text-blue-600 font-semibold flex items-center gap-1 hover:text-blue-700">
                  📞 {listing.contactPhone}
                </a>
              )}
            </div>
          ) : (
            <button onClick={() => setShowContact(true)}
              className="w-full text-center bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-bold py-2 rounded-xl transition">
              📞 Show Contact
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default ListingCard