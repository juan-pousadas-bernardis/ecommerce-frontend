// src/services/products.service.js
import api from './api'

const normalizeProduct = (p) => ({
  ...p,
  id: p.id || p._id,
  audioUrl: p.audioUrl || p.audrioUrl || '',
  audrioUrl: p.audrioUrl || p.audioUrl || ''
})

const buildProductPayload = (productData, imageFile) => {
  const audio = productData.audioUrl || productData.audrioUrl || ''

  if (imageFile instanceof File) {
    const formData = new FormData()
    formData.append('name', productData.name || '')
    formData.append('price', String(Number(productData.price) || 0))
    formData.append('category', productData.category || '')
    formData.append('description', productData.description || '')
    formData.append('stock', String(productData.stock !== undefined && productData.stock !== '' ? Number(productData.stock) : 10))
    if (productData.bpm !== undefined && productData.bpm !== '') {
      formData.append('bpm', String(Number(productData.bpm)))
    }
    formData.append('audioUrl', audio)
    formData.append('image', imageFile)
    return { body: formData, isMultipart: true }
  }

  return {
    body: {
      name: productData.name,
      price: Number(productData.price) || 0,
      bpm: productData.bpm ? Number(productData.bpm) : undefined,
      category: productData.category,
      description: productData.description,
      stock: productData.stock !== undefined && productData.stock !== '' ? Number(productData.stock) : 10,
      image: productData.image || '',
      audioUrl: audio
    },
    isMultipart: false
  }
}

export const getProducts = async () => {
  const { data } = await api.get('/api/products')
  return Array.isArray(data) ? data.map(normalizeProduct) : []
}

export const getProductById = async (id) => {
  const { data } = await api.get(`/api/products/${id}`)
  return normalizeProduct(data)
}

export const createProduct = async (productData, imageFile = null) => {
  const { body, isMultipart } = buildProductPayload(productData, imageFile)
  const { data } = await api.post('/api/products', body, {
    headers: isMultipart ? { 'Content-Type': 'multipart/form-data' } : undefined
  })
  return normalizeProduct(data)
}

export const updateProduct = async (id, productData, imageFile = null) => {
  const { body, isMultipart } = buildProductPayload(productData, imageFile)
  const { data } = await api.put(`/api/products/${id}`, body, {
    headers: isMultipart ? { 'Content-Type': 'multipart/form-data' } : undefined
  })
  return normalizeProduct(data)
}

export const deleteProduct = async (id) => {
  const { data } = await api.delete(`/api/products/${id}`)
  return data
}
