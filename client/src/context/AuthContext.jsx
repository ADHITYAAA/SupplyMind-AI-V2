import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authApi } from '../api/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('sm_token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function bootstrap() {
      const storedToken = localStorage.getItem('sm_token')

      if (!storedToken) {
        setLoading(false)
        return
      }

      try {
        const me = await authApi.me()
        if (!cancelled) {
          setUser(me)
          setToken(storedToken)
        }
      } catch {
        localStorage.removeItem('sm_token')
        localStorage.removeItem('sm_user')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    bootstrap()
    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const { user: loggedInUser, tokens } = await authApi.login({ email, password })
    localStorage.setItem('sm_token', tokens.accessToken)
    localStorage.setItem('sm_user', JSON.stringify(loggedInUser))
    setUser(loggedInUser)
    setToken(tokens.accessToken)
    return loggedInUser
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('sm_token')
    localStorage.removeItem('sm_user')
    setUser(null)
    setToken(null)
  }, [])

  const hasRole = useCallback(
    (...roles) => !!user && roles.includes(user.role),
    [user]
  )

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: !!user,
      login,
      logout,
      hasRole
    }),
    [user, token, loading, login, logout, hasRole]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
