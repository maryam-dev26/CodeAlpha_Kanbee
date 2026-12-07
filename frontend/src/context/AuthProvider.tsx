import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/auth'
import type { AuthUser, LoginInput, RegisterInput } from '../services/auth'
import { setSessionExpiredHandler } from '../utils/api'
import { AuthContext } from './AuthContext'
import type { AuthStatus } from './AuthContext'

interface AuthProviderProps {
  children: ReactNode
}

function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')
  const sessionActionStartedRef = useRef(false)

  const markUnauthenticated = useCallback(() => {
    setUser(null)
    setStatus('unauthenticated')
  }, [])

  useEffect(() => {
    setSessionExpiredHandler(markUnauthenticated)

    return () => {
      setSessionExpiredHandler(null)
    }
  }, [markUnauthenticated])

  useEffect(() => {
    let isActive = true

    async function loadSession() {
      try {
        const currentUser = await fetchCurrentUser()

        if (isActive && !sessionActionStartedRef.current) {
          setUser(currentUser)
          setStatus('authenticated')
        }
      } catch {
        if (isActive && !sessionActionStartedRef.current) {
          markUnauthenticated()
        }
      }
    }

    loadSession()

    return () => {
      isActive = false
    }
  }, [markUnauthenticated])

  const login = useCallback(async (input: LoginInput) => {
    const authenticatedUser = await loginUser(input)
    sessionActionStartedRef.current = true
    setUser(authenticatedUser)
    setStatus('authenticated')
  }, [])

  const register = useCallback(async (input: RegisterInput) => {
    const authenticatedUser = await registerUser(input)
    sessionActionStartedRef.current = true
    setUser(authenticatedUser)
    setStatus('authenticated')
  }, [])

  const logout = useCallback(async () => {
    sessionActionStartedRef.current = true

    try {
      await logoutUser()
    } catch {
      // Clear the local session even if the server is temporarily unreachable.
    } finally {
      markUnauthenticated()
    }
  }, [markUnauthenticated])

  const value = useMemo(
    () => ({ user, status, login, register, logout }),
    [user, status, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
