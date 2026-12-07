// src/services/users.service.js
import api from './api'

const normalizeUser = (u) => {
  if (!u) return null
  const avatar = u.avatar || u.image || '/assets/images/user2.png'
  return {
    ...u,
    id: u.id || u._id,
    avatar,
    image: avatar
  }
}

const buildUserPayload = (userData, imageFile) => {
  const nameVal = (userData.fullname || userData.name || '').trim()
  const emailVal = (userData.email || '').trim()
  const birthVal = userData.birthdate || userData.birthDate || ''
  const imageVal = userData.image || userData.avatar || ''

  if (imageFile instanceof File) {
    const formData = new FormData()
    if (nameVal) formData.append('name', nameVal)
    if (emailVal) formData.append('email', emailVal)
    if (userData.password) formData.append('password', String(userData.password).trim())
    if (userData.role) formData.append('role', userData.role)
    if (birthVal) formData.append('birthDate', birthVal)
    if (userData.province !== undefined) formData.append('province', userData.province)
    if (userData.notes !== undefined) formData.append('notes', userData.notes)
    formData.append('image', imageFile)
    return { body: formData, isMultipart: true }
  }

  const payload = {
    name: nameVal,
    email: emailVal,
    birthDate: birthVal,
    province: userData.province,
    notes: userData.notes,
    ...(userData.role ? { role: userData.role } : {}),
    ...(userData.password ? { password: String(userData.password).trim() } : {}),
    ...(imageVal ? { image: imageVal, avatar: imageVal } : {})
  }

  Object.keys(payload).forEach((key) => payload[key] === undefined && delete payload[key])
  return { body: payload, isMultipart: false }
}

export const loginUser = async ({ email, password }) => {
  const { data } = await api.post('/api/users/login', {
    email: (email || '').trim(),
    password: String(password || '').trim()
  })
  return {
    token: data.token,
    user: normalizeUser(data.user)
  }
}

export const getUsers = async () => {
  const { data } = await api.get('/api/users')
  return Array.isArray(data) ? data.map(normalizeUser) : []
}

export const getUserById = async (id) => {
  const { data } = await api.get(`/api/users/${id}`)
  return normalizeUser(data)
}

export const createUser = async (userData, imageFile = null) => {
  const { body, isMultipart } = buildUserPayload(userData, imageFile)
  const { data } = await api.post('/api/users', body, {
    headers: isMultipart ? { 'Content-Type': 'multipart/form-data' } : undefined
  })
  return {
    user: normalizeUser(data.user || data),
    token: data.token || null
  }
}

export const updateUser = async (id, userData, imageFile = null) => {
  const { body, isMultipart } = buildUserPayload(userData, imageFile)
  const { data } = await api.put(`/api/users/${id}`, body, {
    headers: isMultipart ? { 'Content-Type': 'multipart/form-data' } : undefined
  })
  return normalizeUser(data)
}

export const deleteUser = async (id) => {
  const { data } = await api.delete(`/api/users/${id}`)
  return data
}
