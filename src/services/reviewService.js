import api from './api'

const reviewService = {
  getByArea: async (areaId, page = 0, size = 10, sortBy = 'newest') => {
    return await api.get(`/reviews/area/${areaId}?page=${page}&size=${size}&sortBy=${sortBy}`)
  },

  getMyReviews: async (page = 0, size = 10) => {
    return await api.get(`/reviews/my-reviews?page=${page}&size=${size}`)
  },

  create: async (data) => {
    return await api.post('/reviews', data)
  },

  update: async (reviewId, data) => {
    return await api.put(`/reviews/${reviewId}`, data)
  },

  delete: async (reviewId) => {
    return await api.delete(`/reviews/${reviewId}`)
  },

  upvote: async (reviewId) => {
    return await api.post(`/reviews/${reviewId}/upvote`)
  },

  downvote: async (reviewId) => {
    return await api.post(`/reviews/${reviewId}/downvote`)
  },
}

export default reviewService