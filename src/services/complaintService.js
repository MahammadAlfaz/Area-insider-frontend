import api from './api'

const complaintService = {
  getByArea: async (areaId, page = 0, size = 10, sortBy = 'newest') => {
    return await api.get(`/complaints/area/${areaId}?page=${page}&size=${size}&sortBy=${sortBy}`)
  },

  getMyComplaints: async (page = 0, size = 10) => {
    return await api.get(`/complaints/my-complaints?page=${page}&size=${size}`)
  },

  create: async (data) => {
    return await api.post('/complaints', data)
  },

  update: async (complaintId, data) => {
    return await api.put(`/complaints/${complaintId}`, data)
  },

  delete: async (complaintId) => {
    return await api.delete(`/complaints/${complaintId}`)
  },

  upvote: async (complaintId) => {
    return await api.post(`/complaints/${complaintId}/upvote`)
  },
}

export default complaintService