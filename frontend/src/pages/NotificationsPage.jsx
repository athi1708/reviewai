import { useState, useEffect, useCallback } from 'react'
import { Bell, Shield, CheckCircle2, Zap, AlertTriangle, GitPullRequest, X, RefreshCw, Trash2 } from 'lucide-react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || '/api'

const typeConfig = {
  pr:       { icon: <GitPullRequest size={14} />, color: '#4f46e5', bg: '#eef2ff' },
  security: { icon: <Shield size={14} />,         color: '#dc2626', bg: '#fef2f2' },
  approved: { icon: <CheckCircle2 size={14} />,   color: '#10b981', bg: '#f0fdf4' },
  ai:       { icon: <Zap size={14} />,            color: '#7c3aed', bg: '#f5f3ff' },
  warning:  { icon: <AlertTriangle size={14} />,  color: '#d97706', bg: '#fffbeb' },
}

function timeAgo(isoString) {
  const diff = (Date.now() - new Date(isoString)) / 1000
  if (diff < 60) return 'Just now'
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`
  return `${Math.floor(diff / 86400)} day${Math.floor(diff / 86400) > 1 ? 's' : ''} ago`
}

export default function NotificationsPage() {
  const [notifs, setNotifs] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  const fetchNotifs = useCallback(async () => {
    try {
      const r = await axios.get(`${API}/notifications`)
      setNotifs(r.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchNotifs() }, [fetchNotifs])

  useEffect(() => {
    const interval = setInterval(fetchNotifs, 15000)
    return () => clearInterval(interval)
  }, [fetchNotifs])

  const dismiss = async (id) => {
    try {
      await axios.delete(`${API}/notifications/${id}`)
      setNotifs(n => n.filter(x => x.id !== id))
    } catch (e) {}
  }

  const markAllRead = async () => {
    try {
      await axios.patch(`${API}/notifications/read-all`)
      setNotifs(n => n.map(x => ({ ...x, read: true })))
    } catch (e) {}
  }

  const markRead = async (id) => {
    try {
      await axios.patch(`${API}/notifications/${id}/read`)
      setNotifs(n => n.map(x => x.id === id ? { ...x, read: true } : x))
    } catch (e) {}
  }

  const clearAll = async () => {
    try {
      await axios.delete(`${API}/notifications/clear/all`)
      setNotifs([])
    } catch (e) {}
  }

  const filtered = notifs.filter(n => {
    if (filter === 'unread') return !n.read
    if (filter === 'security') return n.type === 'security'
    if (filter === 'ai') return n.type === 'ai'
    return true
  })

  const unread = notifs.filter(n => !n.read).length

  return (
    <div style={{ maxWidth: 680 }}>
      <div style={{ borderRadius: 16, overflow: 'hidden', background: '#fff', border: '1px solid #e2e8f0' }}>

        {/* Header */}
        <div style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bell size={16} color="#4f46e5" />
            <span style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Notifications</span>
            {unread > 0 && (
              <span style={{ fontSize: 10, fontWeight: 700, background: '#ef4444', color: '#fff', borderRadius: 20, padding: '1px 8px' }}>{unread} new</span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button onClick={fetchNotifs}
              style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#64748b', border: 'none', background: 'transparent', cursor: 'pointer' }}>
              <RefreshCw size={12} /> Refresh
            </button>
            {unread > 0 && (
              <button onClick={markAllRead}
                style={{ fontSize: 11, fontWeight: 500, color: '#4f46e5', border: 'none', background: 'transparent', cursor: 'pointer' }}>
                Mark all read
              </button>
            )}
            {notifs.length > 0 && (
              <button onClick={clearAll}
                style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#ef4444', border: 'none', background: 'transparent', cursor: 'pointer' }}>
                <Trash2 size={11} /> Clear all
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div style={{ padding: '8px 12px', display: 'flex', gap: 4, borderBottom: '1px solid #f8fafc' }}>
          {['all', 'unread', 'security', 'ai'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{ padding: '4px 12px', borderRadius: 8, fontSize: 11, fontWeight: 500, border: 'none', cursor: 'pointer', background: filter === f ? '#eef2ff' : 'transparent', color: filter === f ? '#4f46e5' : '#64748b', textTransform: 'capitalize' }}>
              {f}
              {f === 'unread' && unread > 0 && (
                <span style={{ marginLeft: 4, fontSize: 10, background: '#ef4444', color: '#fff', borderRadius: 20, padding: '0px 5px' }}>{unread}</span>
              )}
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>Loading…</div>
        ) : filtered.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 60, gap: 12 }}>
            <Bell size={32} color="#e2e8f0" />
            <div style={{ fontSize: 14, fontWeight: 600, color: '#94a3b8' }}>No notifications yet</div>
            <div style={{ fontSize: 12, color: '#cbd5e1' }}>Trigger an AI review to see notifications here</div>
          </div>
        ) : (
          filtered.map(n => {
            const tc = typeConfig[n.type] || typeConfig.ai
            return (
              <div key={n.id} onClick={() => markRead(n.id)}
                style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '14px 20px', borderBottom: '1px solid #f8fafc', background: !n.read ? '#fafbff' : 'transparent', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                onMouseLeave={e => e.currentTarget.style.background = !n.read ? '#fafbff' : 'transparent'}
              >
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: tc.bg, color: tc.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                  {tc.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                    <span style={{ fontSize: 13, fontWeight: n.read ? 400 : 600, color: '#0f172a' }}>{n.title}</span>
                    {!n.read && <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#4f46e5', flexShrink: 0 }} />}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.5 }}>{n.body}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                    {n.repo && (
                      <span style={{ fontSize: 10, background: '#f1f5f9', color: '#475569', padding: '1px 7px', borderRadius: 4, fontFamily: 'monospace' }}>
                        {n.repo.split('/')[1] || n.repo}
                      </span>
                    )}
                    {n.pr_number > 0 && (
                      <span style={{ fontSize: 10, color: '#94a3b8' }}>PR #{n.pr_number}</span>
                    )}
                    <span style={{ fontSize: 11, color: '#94a3b8' }}>{timeAgo(n.time)}</span>
                  </div>
                </div>
                <button onClick={e => { e.stopPropagation(); dismiss(n.id) }}
                  style={{ flexShrink: 0, background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 4, borderRadius: 4, marginTop: 2 }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#0f172a' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8' }}>
                  <X size={13} />
                </button>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}