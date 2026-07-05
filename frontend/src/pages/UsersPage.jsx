import { useState } from 'react'
import { useApi } from '../hooks/useApi'
import axios from 'axios'
import { Users, Mail, Clock, Trash2, Shield, RefreshCw, UserCheck } from 'lucide-react'

const API = import.meta.env.VITE_API_URL || '/api'

function timeAgo(isoString) {
  if (!isoString) return 'Never'
  const diff = (Date.now() - new Date(isoString)) / 1000
  if (diff < 60) return 'Just now'
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`
  if (diff < 604800) return `${Math.floor(diff / 86400)} day${Math.floor(diff / 86400) > 1 ? 's' : ''} ago`
  return new Date(isoString).toLocaleDateString()
}

export default function UsersPage() {
  const { data: users, loading, error, refetch } = useApi(() =>
    axios.get(`${API}/auth/users`).then(r => r.data)
  )
  const [deleting, setDeleting] = useState(null)

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"? This cannot be undone.`)) return
    setDeleting(id)
    try {
      await axios.delete(`${API}/auth/users/${id}`)
      refetch()
    } catch (e) {
      alert('Failed to delete user')
    } finally {
      setDeleting(null)
    }
  }

  const total = users?.length || 0
  const activeToday = users?.filter(u => {
    if (!u.last_login) return false
    return (Date.now() - new Date(u.last_login)) < 86400000
  }).length || 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
        {[
          { icon: <Users size={16} />, label: 'Total Users', value: total, color: '#4f46e5', bg: 'linear-gradient(135deg,#4f46e5,#6366f1)' },
          { icon: <UserCheck size={16} />, label: 'Active Today', value: activeToday, color: '#10b981', bg: 'linear-gradient(135deg,#10b981,#34d399)' },
          { icon: <Shield size={16} />, label: 'Auth System', value: 'Bcrypt', color: '#f59e0b', bg: 'linear-gradient(135deg,#f59e0b,#fbbf24)' },
        ].map((s, i) => (
          <div key={i} style={{ borderRadius: 16, padding: 20, background: s.bg, position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
            <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', marginBottom: 12 }}>{s.icon}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#fff' }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Users table */}
      <div style={{ borderRadius: 16, overflow: 'hidden', background: '#fff', border: '1px solid #e2e8f0' }}>
        <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9' }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Registered Users</div>
            <div style={{ fontSize: 12, color: '#64748b' }}>All accounts stored in your database</div>
          </div>
          <button onClick={refetch}
            style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 500, color: '#4f46e5', background: '#eef2ff', border: '1px solid #e0e7ff', borderRadius: 8, padding: '6px 14px', cursor: 'pointer' }}>
            <RefreshCw size={12} /> Refresh
          </button>
        </div>

        {loading && (
          <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>Loading users…</div>
        )}

        {error && (
          <div style={{ padding: 20, color: '#ef4444', fontSize: 13 }}>Error loading users: {error}</div>
        )}

        {!loading && users?.length === 0 && (
          <div style={{ padding: 60, textAlign: 'center' }}>
            <Users size={32} color="#e2e8f0" style={{ marginBottom: 12 }} />
            <div style={{ fontSize: 14, fontWeight: 600, color: '#94a3b8' }}>No users registered yet</div>
            <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 4 }}>Users will appear here after they create an account</div>
          </div>
        )}

        {!loading && users?.length > 0 && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                {['#', 'Name', 'Email', 'Joined', 'Last Login', 'Status', ''].map((col, i) => (
                  <th key={i} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #f1f5f9' }}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((user, i) => {
                const initials = user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                const colors = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']
                const color = colors[user.id % colors.length]
                const isActiveToday = user.last_login && (Date.now() - new Date(user.last_login)) < 86400000

                return (
                  <tr key={user.id} style={{ borderBottom: '1px solid #f8fafc' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '12px 16px', fontSize: 12, color: '#94a3b8' }}>{i + 1}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 34, height: 34, borderRadius: '50%', background: color + '18', color, fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {initials}
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 500, color: '#0f172a' }}>{user.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Mail size={12} color="#94a3b8" />
                        <span style={{ fontSize: 13, color: '#475569' }}>{user.email}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Clock size={12} color="#94a3b8" />
                        <span style={{ fontSize: 12, color: '#64748b' }}>{timeAgo(user.created_at)}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontSize: 12, color: isActiveToday ? '#10b981' : '#94a3b8', fontWeight: isActiveToday ? 500 : 400 }}>
                        {timeAgo(user.last_login)}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: user.is_active ? '#f0fdf4' : '#fef2f2', color: user.is_active ? '#10b981' : '#ef4444' }}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button onClick={() => handleDelete(user.id, user.name)}
                        disabled={deleting === user.id}
                        style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#ef4444', background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px 8px', borderRadius: 6 }}
                        onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <Trash2 size={12} />
                        {deleting === user.id ? 'Deleting…' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Info */}
      <div style={{ padding: '14px 18px', borderRadius: 12, background: '#f8fafc', border: '1px solid #f1f5f9' }}>
        <div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.6 }}>
          🔐 <strong>Passwords are never stored in plain text.</strong> ReviewAI uses bcrypt hashing — even you can't see users' passwords. Each login is recorded with timestamp.
        </div>
      </div>
    </div>
  )
}