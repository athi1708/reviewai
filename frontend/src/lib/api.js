import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 30000,
})

// Get user_id from localStorage
const getUserId = () => {
  try {
    const user = JSON.parse(localStorage.getItem('reviewai_user') || '{}')
    return user?.id || null
  } catch {
    return null
  }
}

// ── PRs ──────────────────────────────────────────────
export const getPRs = (skip = 0, limit = 20) => {
  const userId = getUserId()
  const params = { skip, limit }
  if (userId) params.user_id = userId
  return api.get('/reviews/prs', { params }).then(r => r.data)
}

export const getPR = (id) => {
  const userId = getUserId()
  const params = {}
  if (userId) params.user_id = userId
  return api.get(`/reviews/prs/${id}`, { params }).then(r => r.data)
}

export const triggerReview = (repo, pr_number) => {
  const userId = getUserId()
  return api.post('/reviews/trigger/sync', {
    repo,
    pr_number,
    user_id: userId
  }).then(r => r.data)
}

// ── Analytics ─────────────────────────────────────────
export const getSummary = () => {
  const userId = getUserId()
  const params = {}
  if (userId) params.user_id = userId
  return api.get('/analytics/summary', { params }).then(r => r.data)
}

export const getTrends = (days = 14) => {
  const userId = getUserId()
  const params = { days }
  if (userId) params.user_id = userId
  return api.get('/analytics/trends', { params }).then(r => r.data)
}

export const getDistribution = () => {
  const userId = getUserId()
  const params = {}
  if (userId) params.user_id = userId
  return api.get('/analytics/distribution', { params }).then(r => r.data)
}

export const getRepoHealth = () => {
  const userId = getUserId()
  const params = {}
  if (userId) params.user_id = userId
  return api.get('/analytics/repos', { params }).then(r => r.data)
}

// ── Notifications ─────────────────────────────────────
export const getNotifications = () => {
  const userId = getUserId()
  const params = {}
  if (userId) params.user_id = userId
  return api.get('/notifications', { params }).then(r => r.data)
}

export const getUnreadCount = () => {
  const userId = getUserId()
  const params = {}
  if (userId) params.user_id = userId
  return api.get('/notifications/unread-count', { params }).then(r => r.data)
}

export const markRead = (id) => api.patch(`/notifications/${id}/read`).then(r => r.data)

export const markAllRead = () => {
  const userId = getUserId()
  const params = {}
  if (userId) params.user_id = userId
  return api.patch('/notifications/read-all', null, { params }).then(r => r.data)
}

export const deleteNotification = (id) => api.delete(`/notifications/${id}`).then(r => r.data)

export const clearAllNotifications = () => {
  const userId = getUserId()
  const params = {}
  if (userId) params.user_id = userId
  return api.delete('/notifications/clear/all', { params }).then(r => r.data)
}

export default api