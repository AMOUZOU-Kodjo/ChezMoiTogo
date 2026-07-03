import { useState, useCallback, useContext, createContext, useMemo, createElement } from 'react'
import { logout as apiLogout } from '../api/index'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
  })

  const token = localStorage.getItem('token')
  const isAuthenticated = !!user && !!token

  const login = useCallback((userData) => {
    const t = userData.token || ''
    localStorage.setItem('user', JSON.stringify(userData))
    if (t) localStorage.setItem('token', t)
    setUser(userData)
  }, [])

  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      const merged = { ...prev, ...updates }
      localStorage.setItem('user', JSON.stringify(merged))
      return merged
    })
  }, [])

  const logout = useCallback(() => {
    apiLogout()
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, token, isAuthenticated, validating: false, login, updateUser, logout }),
    [user, token, isAuthenticated, login, updateUser, logout]
  )

  return createElement(AuthContext.Provider, { value }, children)
}

const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}

export default useAuth
