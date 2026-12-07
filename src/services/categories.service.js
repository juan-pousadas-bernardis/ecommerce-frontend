// src/services/categories.service.js
import api from './api'

export const getCategories = async () => {
  const { data } = await api.get('/api/categories')
  return data
}

export const createCategory = async (name) => {
  const { data } = await api.post('/api/categories', { name })
  return data
}

export const updateCategory = async (id, name) => {
  const { data } = await api.put(`/api/categories/${id}`, { name })
  return data
}

export const deleteCategory = async (id) => {
  const { data } = await api.delete(`/api/categories/${id}`)
  return data
}
