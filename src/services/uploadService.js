import api from './api'

/**
 * Upload multiple images and return their URLs
 */
export const uploadImages = async (files, folder = 'general') => {
  if (!files || files.length === 0) return []

  const formData = new FormData()
  files.forEach((file) => {
    formData.append('files', file)
  })
  formData.append('folder', folder)

  const data = await api.post('/uploads/images', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

  return data.urls || data.data?.urls || data || []
}

/**
 * Upload single image
 */
export const uploadImage = async (file, folder = 'general') => {
  const urls = await uploadImages([file], folder)
  return urls[0] || null
}

/**
 * Delete an uploaded image
 */
export const deleteImage = async (imageUrl) => {
  try {
    await api.delete('/uploads/image', { params: { imageUrl } })
  } catch (err) {
    console.error('Delete image error:', err)
  }
}