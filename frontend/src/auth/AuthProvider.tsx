import React, { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/api'
import type { AuthResponse } from '../types/models'

type AuthContextType = {
  token: string | null
  roles: string[]
  isAdmin: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const parseRolesFromToken = (token: string | null): string[] => {
  if (!token) return []
  try {
    const parts = token.split('.')
    if (parts.length < 2) return []
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const payloadText = atob(padded)
    const payload = JSON.parse(payloadText) as { roles?: unknown }
    if (!Array.isArray(payload.roles)) return []
    return payload.roles.filter((r): r is string => typeof r === 'string')
  } catch {
    return []
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))
  const [roles, setRoles] = useState<string[]>(() => {
    const raw = localStorage.getItem('roles')
    if (!raw) return []
    try {
      const parsed = JSON.parse(raw) as unknown
      if (Array.isArray(parsed)) {
        return parsed.filter((r): r is string => typeof r === 'string')
      }
      return parseRolesFromToken(localStorage.getItem('token'))
    } catch {
      return parseRolesFromToken(localStorage.getItem('token'))
    }
  })

  useEffect(() => {
    if (token) localStorage.setItem('token', token)
    else localStorage.removeItem('token')
  }, [token])

  useEffect(() => {
    localStorage.setItem('roles', JSON.stringify(roles))
  }, [roles])

  const login = async (username: string, password: string) => {
    const resp = await api.post('/auth/login', { username, password })
    const data = resp.data as AuthResponse
    setToken(data.token)
    setRoles((data.roles && data.roles.length > 0) ? data.roles : parseRolesFromToken(data.token))
  }

  const logout = () => {
    setToken(null)
    setRoles([])
    localStorage.removeItem('roles')
  }

  return (
    <AuthContext.Provider value={{ token, roles, isAdmin: roles.includes('ROLE_ADMIN'), login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
