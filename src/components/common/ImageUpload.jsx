import React, { useState, useRef } from 'react'
import toast from 'react-hot-toast'

const ImageUpload = ({ images = [], setImages, maxImages = 5, label = 'Upload Photos' }) => {
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef(null)

  const MAX_SIZE_MB = 5
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']

  const validateFile = (file) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error(`${file.name}: Only JPG, PNG, WEBP allowed`)
      return false
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      toast.error(`${file.name}: Max ${MAX_SIZE_MB}MB allowed`)
      return false
    }
    return true
  }

  const handleFiles = async (files) => {
    const fileArray = Array.from(files)
    const remaining = maxImages - images.length

    if (remaining <= 0) {
      toast.error(`Maximum ${maxImages} images allowed`)
      return
    }

    const validFiles = fileArray.filter(validateFile).slice(0, remaining)
    if (validFiles.length === 0) return

    setUploading(true)

    try {
      const newImages = await Promise.all(
        validFiles.map(async (file) => {
          // Create preview
          const preview = URL.createObjectURL(file)
          return { file, preview, uploaded: false }
        })
      )

      setImages(prev => [...prev, ...newImages])
      toast.success(`${newImages.length} image(s) added`)
    } catch (err) {
      toast.error('Failed to process images')
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragActive(false)
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragActive(true)
  }

  const handleDragLeave = () => setDragActive(false)

  const removeImage = (index) => {
    setImages(prev => {
      const updated = [...prev]
      // Revoke object URL to prevent memory leaks
      if (updated[index]?.preview) {
        URL.revokeObjectURL(updated[index].preview)
      }
      updated.splice(index, 1)
      return updated
    })
  }

  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-2">
        {label}
        <span className="text-gray-400 font-normal ml-1">
          ({images.length}/{maxImages})
        </span>
      </label>

      {/* Preview Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-3">
          {images.map((img, index) => (
            <div key={index} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
              <img
                src={img.preview || img.url || img}
                alt={`Upload ${index + 1}`}
                className="w-full h-full object-cover"
              />

              {/* Overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="w-8 h-8 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600 flex items-center justify-center text-sm shadow-lg transform group-hover:scale-100 scale-75"
                >
                  ✕
                </button>
              </div>

              {/* Upload status badge */}
              {img.uploaded && (
                <div className="absolute top-1 right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Drop Zone */}
      {images.length < maxImages && (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
            dragActive
              ? 'border-blue-500 bg-blue-50 scale-[1.02]'
              : 'border-gray-200 bg-gray-50 hover:border-blue-400 hover:bg-blue-50/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
          />

          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <div className="animate-spin w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full" />
              <p className="text-sm text-blue-600 font-medium">Processing...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-700">
                  <span className="text-blue-600">Click to upload</span> or drag & drop
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  JPG, PNG, WEBP • Max {MAX_SIZE_MB}MB each • Up to {maxImages} images
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ImageUpload