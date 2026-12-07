// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react'
import Swal from 'sweetalert2'

const AuthContext = createContext()

const AUTH_STORAGE_KEY = 'beatshop_current_user'
const TOKEN_STORAGE_KEY = 'beatshop_token'

export const decodeJwtPayload = (token) => {
  try {
    if (!token) return null
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    const parsed = JSON.parse(jsonPayload)
    if (parsed.exp && parsed.exp * 1000 < Date.now()) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY) || localStorage.getItem('token')
    if (!savedToken) return null
    const payload = decodeJwtPayload(savedToken)
    if (!payload) {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      localStorage.removeItem('token')
      localStorage.removeItem(AUTH_STORAGE_KEY)
      return null
    }
    return savedToken
  })

  const [user, setUser] = useState(() => {
    try {
      const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY) || localStorage.getItem('token')
      if (!savedToken || !decodeJwtPayload(savedToken)) return null
      const saved = localStorage.getItem(AUTH_STORAGE_KEY)
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    if (user && token) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user))
      localStorage.setItem(TOKEN_STORAGE_KEY, token)
      localStorage.setItem('token', token)
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY)
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      localStorage.removeItem('token')
    }
  }, [user, token])

  const login = (userData, authToken) => {
    const normalizedUser = {
      ...userData,
      id: userData.id || userData._id,
      name: userData.name || userData.fullname || userData.email?.split('@')[0] || 'Usuario',
      role: userData.role || 'client',
      avatar: userData.avatar || userData.image || userData.photo || '/assets/images/user2.png',
      image: userData.image || userData.avatar || userData.photo || '/assets/images/user2.png'
    }
    if (authToken) {
      setToken(authToken)
      localStorage.setItem(TOKEN_STORAGE_KEY, authToken)
      localStorage.setItem('token', authToken)
    }
    setUser(normalizedUser)
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(normalizedUser))
    return normalizedUser
  }

  const clearSession = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem(AUTH_STORAGE_KEY)
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    localStorage.removeItem('token')
  }

  const logout = () => {
    Swal.fire({
      title: '¿Cerrar sesión?',
      text: '¿Estás seguro de que deseas salir de tu cuenta?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#6741BE',
      cancelButtonColor: '#999',
      confirmButtonText: 'Sí, cerrar sesión',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        clearSession()
        Swal.fire({
          title: 'Sesión cerrada',
          text: 'Hasta pronto.',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false
        })
      }
    })
  }

  const updateUser = (updatedData) => {
    setUser((prev) => {
      if (!prev) return prev
      const next = {
        ...prev,
        ...updatedData,
        avatar: updatedData.avatar || updatedData.image || prev.avatar,
        image: updatedData.image || updatedData.avatar || prev.image
      }
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }

  const tokenPayload = decodeJwtPayload(token)
  const userRole = tokenPayload?.role || user?.role || null

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        userRole,
        isAuthenticated: Boolean(user && token && tokenPayload),
        isAdmin: Boolean(user && token && userRole === 'admin'),
        login,
        logout,
        clearSession,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider')
  }
  return context
}
