// src/services/api.js
import axios from 'axios'

export const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000').replace(/\/+$/, '')

const api = axios.create({
  baseURL: BACKEND_URL
})

// Adjuntar automáticamente el token JWT en cada petición si existe en localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('beatshop_token') || localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

export default api
