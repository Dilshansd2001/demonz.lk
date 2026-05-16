import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('demonz_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('demonz_token')
      localStorage.removeItem('demonz_user')
    }
    return Promise.reject(err)
  }
)

export const authAPI = {
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (data) => api.put('/auth/profile', data).then((r) => r.data),
}

export const productsAPI = {
  getAll: (params) => api.get('/products', { params }).then((r) => r.data),
  getBySlug: (slug) => api.get(`/products/${slug}`).then((r) => r.data),
  create: (data) => api.post('/products', data).then((r) => r.data),
  update: (id, data) => api.put(`/products/${id}`, data).then((r) => r.data),
  delete: (id) => api.delete(`/products/${id}`).then((r) => r.data),
  uploadImage: (file) => {
    const fd = new FormData()
    fd.append('image', file)
    return api.post('/products/upload/image', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data)
  },
}

export const ordersAPI = {
  create: (data) => api.post('/orders', data).then((r) => r.data),
  getAll: () => api.get('/orders').then((r) => r.data),
  getById: (id) => api.get(`/orders/${id}`).then((r) => r.data),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }).then((r) => r.data),
}

export const customRequestsAPI = {
  create: (data) => {
    if (data instanceof FormData) {
      return api.post('/custom-requests', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }).then((r) => r.data)
    }
    return api.post('/custom-requests', data).then((r) => r.data)
  },
  getAll: () => api.get('/custom-requests').then((r) => r.data),
  getById: (id) => api.get(`/custom-requests/${id}`).then((r) => r.data),
  updateStatus: (id, data) => api.put(`/custom-requests/${id}`, data).then((r) => r.data),
}

export const paymentsAPI = {
  init: (data) => api.post('/payments/init', data).then((r) => r.data),
  verify: (orderId) => api.get('/payments/verify', { params: { order_id: orderId } }).then((r) => r.data),
}

export const designsAPI = {
  list: (email) => api.get('/designs', { params: { email } }).then((r) => r.data),
  get: (id) => api.get(`/designs/${id}`).then((r) => r.data),
  create: (data) => api.post('/designs', data).then((r) => r.data),
  update: (id, data) => api.put(`/designs/${id}`, data).then((r) => r.data),
  delete: (id) => api.delete(`/designs/${id}`).then((r) => r.data),
}

export const aiAPI = {
  generateGeminiMockup: (data) => api.post('/ai/gemini-mockup', data).then((r) => r.data),
}

export const seedAPI = {
  seed: () => api.post('/seed').then((r) => r.data),
}

export default api
