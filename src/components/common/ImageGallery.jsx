import React, { useState } from 'react'

const ImageGallery = ({ images = [] }) => {
  const [selectedIndex, setSelectedIndex] = useState(null)

  if (images.length === 0) return null

  const getUrl = (img) => {
    if (typeof img === 'string') return img
    return img?.url || img?.preview || ''
  }

  const openLightbox = (index) => setSelectedIndex(index)
  const closeLightbox = () => setSelectedIndex(null)

  const goNext = (e) => {
    e.stopPropagation()
    setSelectedIndex(prev => (prev + 1) % images.length)
  }

  const goPrev = (e) => {
    e.stopPropagation()
    setSelectedIndex(prev => (prev - 1 + images.length) % images.length)
  }

  return (
    <>
      {/* Thumbnail Grid */}
      <div className={`grid gap-2 ${
        images.length === 1 ? 'grid-cols-1' :
        images.length === 2 ? 'grid-cols-2' :
        'grid-cols-3'
      }`}>
        {images.slice(0, 4).map((img, index) => (
          <div
            key={index}
            onClick={() => openLightbox(index)}
            className={`relative cursor-pointer rounded-xl overflow-hidden bg-gray-100 ${
              images.length === 1 ? 'h-48' :
              images.length === 2 ? 'h-36' : 'h-28'
            } group`}
          >
            <img
              src={getUrl(img)}
              alt={`Photo ${index + 1}`}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition" />

            {/* More indicator */}
            {index === 3 && images.length > 4 && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <span className="text-white font-bold text-lg">+{images.length - 4}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Lightbox Modal */}
      {selectedIndex !== null && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4"
          onClick={closeLightbox}
        >
          {/* Close Button */}
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white text-xl backdrop-blur-sm transition z-10"
          >
            ✕
          </button>

          {/* Counter */}
          <div className="absolute top-4 left-4 bg-white/20 backdrop-blur-sm text-white text-sm px-3 py-1.5 rounded-full">
            {selectedIndex + 1} / {images.length}
          </div>

          {/* Previous */}
          {images.length > 1 && (
            <button
              onClick={goPrev}
              className="absolute left-4 w-12 h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white text-2xl backdrop-blur-sm transition"
            >
              ‹
            </button>
          )}

          {/* Image */}
          <img
            src={getUrl(images[selectedIndex])}
            alt={`Full view ${selectedIndex + 1}`}
            className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />

          {/* Next */}
          {images.length > 1 && (
            <button
              onClick={goNext}
              className="absolute right-4 w-12 h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white text-2xl backdrop-blur-sm transition"
            >
              ›
            </button>
          )}
        </div>
      )}
    </>
  )
}

export default ImageGallery