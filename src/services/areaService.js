import api from './api'

const areaService = {
  getAll: async (page = 0, size = 10) => {
    return await api.get(`/areas?page=${page}&size=${size}`)
  },

  getById: async (areaId) => {
    return await api.get(`/areas/${areaId}`)
  },

  search: async (keyword, page = 0, size = 10) => {
    return await api.get(`/areas/search?keyword=${keyword}&page=${page}&size=${size}`)
  },

  getTopRated: async () => {
    return await api.get('/areas/top-rated')
  },

  getMostReviewed: async () => {
    return await api.get('/areas/most-reviewed')
  },

  create: async (data) => {
    return await api.post('/areas', data)
  },
}

export default areaService