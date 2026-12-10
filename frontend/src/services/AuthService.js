import apiClient, { AUTH_TOKEN_KEY } from './apiClient'

function saveToken(token) {
  if (!token) {
    throw new Error('La API no devolvió un token de sesión')
  }

  window.localStorage.setItem(AUTH_TOKEN_KEY, token)
}

const authService = {
  async register(credentials) {
    const { data } = await apiClient.post('/auth/register', credentials)
    saveToken(data.token)
    return data.user
  },

  async login(credentials) {
    const { data } = await apiClient.post('/auth/login', credentials)
    saveToken(data.token)
    return data.user
  },

  async getCurrentUser() {
    const { data } = await apiClient.get('/auth/me')
    return data.user
  },

  logout() {
    window.localStorage.removeItem(AUTH_TOKEN_KEY)
  },

  async requestPasswordReset(email) {
    const { data } = await apiClient.post('/auth/forgot-password', { email })
    return data
  },

  async resetPassword(credentials) {
    const { data } = await apiClient.post('/auth/reset-password', credentials)
    return data
  }
}



export default authService
