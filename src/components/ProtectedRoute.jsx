// src/components/ProtectedRoute.jsx
import React from 'react'
import { Navigate } from 'react-router-dom'
import { decodeJwtPayload, useAuth } from '../context/AuthContext'

const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, user, token } = useAuth()

  const storedToken = token || localStorage.getItem('beatshop_token') || localStorage.getItem('token')
  const payload = decodeJwtPayload(storedToken)

  if (!isAuthenticated || !storedToken || !payload) {
    return <Navigate to="/login" replace />
  }

  const currentRole = payload.role || user?.role

  if (requiredRole && currentRole !== requiredRole) {
    return <Navigate to="/" replace />
  }

  return children
}

export default ProtectedRoute
