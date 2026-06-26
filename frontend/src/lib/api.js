import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 30000,
})

// ── PRs ──────────────────────────────────────────────
export const getPRs = (skip = 0, limit = 20) =>
  api.get(`/reviews/prs?skip=${skip}&limit=${limit}`).then(r => r.data)

export const getPR = (id) =>
  api.get(`/reviews/prs/${id}`).then(r => r.data)

export const triggerReview = (repo, pr_number) =>
  api.post('/reviews/trigger/sync', { repo, pr_number }).then(r => r.data)

// ── Analytics ─────────────────────────────────────────
export const getSummary = () =>
  api.get('/analytics/summary').then(r => r.data)

export const getTrends = (days = 14) =>
  api.get(`/analytics/trends?days=${days}`).then(r => r.data)

export const getDistribution = () =>
  api.get('/analytics/distribution').then(r => r.data)

export const getRepoHealth = () =>
  api.get('/analytics/repos').then(r => r.data)

export default api
