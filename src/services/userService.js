import api from './api'

const userService = {
  getProfile: async () => {
    return await api.get('/users/profile')  // ✅ This is correct, endpoint exists
  },

  updateProfile: async (data) => {
    return await api.put('/users/profile', data)
  },

  changePassword: async (currentPassword, newPassword) => {
    return await api.patch('/users/change-password', { currentPassword, newPassword })
  },
}

export default userService