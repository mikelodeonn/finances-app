import { createContext, useContext, useEffect, useState } from 'react'
import authService from '../services/AuthService'
import { AUTH_TOKEN_KEY } from '../services/apiClient'

const AuthContext = createContext(null)

function getErrorMessage(error) {
  return error.response?.data?.message || 'No se pudo validar la sesión.'
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    async function restoreSession() {
      const token = window.localStorage.getItem(AUTH_TOKEN_KEY)

      if (!token) {
        if (isMounted) setIsLoading(false)
        return
      }

      try {
        const currentUser = await authService.getCurrentUser()
        if (isMounted) setUser(currentUser)
      } catch (error) {
        if ([401, 404].includes(error.response?.status)) {
          authService.logout()
        }
        if (isMounted) setUser(null)
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    restoreSession()

    return () => {
      isMounted = false
    }
  }, [])

  async function login(credentials) {
    const authenticatedUser = await authService.login(credentials)
    setUser(authenticatedUser)
    return authenticatedUser
  }

  async function register(credentials) {
    const registeredUser = await authService.register(credentials)
    setUser(registeredUser)
    return registeredUser
  }

  function logout() {
    authService.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, register, logout, getErrorMessage }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider')
  }

  return context
}
