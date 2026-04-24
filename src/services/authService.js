import api from './api'
import Cookies from 'js-cookie'

const authService = {
  register: async (data) => {
    const response = await api.post('/auth/register', data)
    if (response?.data?.token) {
      Cookies.set('token', response.data.token, { expires: 1 })
    }
    return response
  },

  login: async (data) => {
    const response = await api.post('/auth/login', data)
    if (response?.data?.token) {
      Cookies.set('token', response.data.token, { expires: 1 })
    }
    return response
  },

  logout: () => {
    Cookies.remove('token')
  },

  getToken: () => Cookies.get('token'),

  isLoggedIn: () => !!Cookies.get('token'),
}

export default authService