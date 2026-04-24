import api from './api'

const listingService = {
  getByArea: async (areaId, page = 0, size = 10, sortBy = 'newest') => {
    return await api.get(`/listings/area/${areaId}?page=${page}&size=${size}&sortBy=${sortBy}`)
  },

  getById: async (listingId) => {
    return await api.get(`/listings/${listingId}`)
  },

  getMyListings: async (page = 0, size = 10) => {
    return await api.get(`/listings/my-listings?page=${page}&size=${size}`)
  },

  create: async (data) => {
    return await api.post('/listings', data)
  },

  update: async (listingId, data) => {
    return await api.put(`/listings/${listingId}`, data)
  },

  delete: async (listingId) => {
    return await api.delete(`/listings/${listingId}`)
  },

  toggleAvailability: async (listingId) => {
    return await api.patch(`/listings/${listingId}/availability`)
  },
}

export default listingService