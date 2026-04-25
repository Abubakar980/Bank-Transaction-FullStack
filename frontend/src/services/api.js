import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
})

// Attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auto logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Auth ──────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  logout:   ()     => api.post('/auth/logout'),
}

// ── Accounts (user) ───────────────────────────────
export const accountAPI = {
  create:     ()          => api.post('/accounts'),
  getAll:     ()          => api.get('/accounts'),
  getBalance: (id)        => api.get(`/accounts/balance/${id}`),
}

// ── Transactions (user) ───────────────────────────
export const transactionAPI = {
  send:       (data)      => api.post('/transactions', data),
  getHistory: (accountId) => api.get(`/transactions/history/${accountId}`),
}

// ── Admin ─────────────────────────────────────────
export const adminAPI = {
  getUsers:           ()                   => api.get('/admin/users'),
  getAccounts:        ()                   => api.get('/admin/accounts'),
  getTransactions:    ()                   => api.get('/admin/transactions'),
  updateAccountStatus:(id, status)         => api.patch(`/admin/accounts/${id}/status`, { status }),
  addFunds:           (data)               => api.post('/admin/funds', data),
}

export default api
