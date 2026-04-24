import { createContext, useContext, useState, useEffect } from 'react'
import authService from '../services/authService'
import userService from '../services/userService'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    checkAuthStatus()
  }, [])

  const checkAuthStatus = async () => {
    try {
      if (authService.isLoggedIn()) {
        // api.js interceptor unwraps response.data
        // So response = ApiResponse { success, data: UserResponse, message }
        // response.data = UserResponse { id, fullName, email, role, ... }
        const response = await userService.getProfile()
        const userData = response?.data

        console.log('Auth check - response:', response)
        console.log('Auth check - userData:', userData)
        console.log('Auth check - role:', userData?.role)

        if (userData) {
          setUser(userData)
          setIsAuthenticated(true)
        } else {
          throw new Error('No user data')
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error)
      authService.logout()
      setUser(null)
      setIsAuthenticated(false)
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    try {
      // api.js interceptor unwraps response.data
      // So response = ApiResponse { success, data: AuthResponse, message }
      // response.data = AuthResponse { token, user }
      // response.data.user = UserResponse { id, fullName, email, role }
      const response = await authService.login({ email, password })

      const userData = response?.data?.user

      console.log('Login - response:', response)
      console.log('Login - user:', userData)
      console.log('Login - role:', userData?.role)

      if (userData) {
        setUser(userData)
        setIsAuthenticated(true)
        toast.success('Login successful!')
      } else {
        throw new Error('No user data in login response')
      }

      return response
    } catch (error) {
      toast.error(error?.message || 'Login failed')
      throw error
    }
  }

  const register = async (data) => {
    try {
      const response = await authService.register(data)
      const userData = response?.data?.user

      if (userData) {
        setUser(userData)
        setIsAuthenticated(true)
        toast.success('Registration successful!')
      }

      return response
    } catch (error) {
      toast.error(error?.message || 'Registration failed')
      throw error
    }
  }

  const logout = () => {
    authService.logout()
    setUser(null)
    setIsAuthenticated(false)
    toast.success('Logged out successfully')
  }

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    setUser,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}