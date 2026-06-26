import { useState } from 'react'
import { Bell, Shield, CheckCircle2, Zap, AlertTriangle, GitPullRequest, X } from 'lucide-react'

const initial = [
  { id: 1, type: 'security', title: 'Critical Security Issue', body: 'SQL injection vulnerability detected in PR #481', time: '2 min ago', read: false, repo: 'api-gateway' },
  { id: 2, type: 'ai',       title: 'AI Review Complete',     body: 'ReviewAI found 3 issues in PR #482 including a race condition.', time: '5 min ago', read: false, repo: 'auth-service' },
  { id: 3, type: 'pr',       title: 'Review Requested',       body: 'Sarah Chen requested your review on PR #482.', time: '12 min ago', read: false, repo: 'auth-service' },
  { id: 4, type: 'approved', title: 'PR Merged',              body: 'PR #479 was merged into main by James Liu.', time: '3 hr ago',  read: true,  repo: 'data-pipeline' },
  { id: 5, type: 'warning',  title: 'High Bug Count',         body: 'PR #478 has 12 potential issues.', time: '5 hr ago',  read: true,  repo: 'data-pipeline' },
]

const typeConfig = {
  pr:       { icon: <GitPullRequest size={14} />, color: '#4f46e5', bg: '#eef2ff' },
  security: { icon: <Shield size={14} />,         color: '#dc2626', bg: '#fef2f2' },
  approved: { icon: <CheckCircle2 size={14} />,   color: '#10b981', bg: '#f0fdf4' },
  ai:       { icon: <Zap size={14} />,            color: '#7c3aed', bg: '#f5f3ff' },
  warning:  { icon: <AlertTriangle size={14} />,  color: '#d97706', bg: '#fffbeb' },
}

export default function NotificationsPage() {
  const [filter, setFilter] = useState('all')
  const [notifs, setNotifs] = useState(initial)

  const dismiss = (id) => setNotifs(n => n.filter(x => x.id !== id))
  const markAllRead = () => setNotifs(n => n.map(x => ({ ...x, read: true })))

  const filtered = notifs.filter(n => {
    if (filter === 'unread') return !n.read
    if (filter === 'security') return n.type === 'security'
    return true
  })
  const unread = notifs.filter(n => !n.read).length

  return (
    <div style={{ maxWidth: 640 }}>
      <div style={{ borderRadius: 16, overflow: 'hidden', background: '#fff', border: '1px solid #e2e8f0' }}>
        <div style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bell size={16} color="#4f46e5" />
            <span style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Notifications</span>
            {unread > 0 && <span style={{ fontSize: 10, fontWeight: 700, background: '#ef4444', color: '#fff', borderRadius: 20, padding: '1px 8px' }}>{unread}</span>}
          </div>
          <button onClick={markAllRead} style={{ fontSize: 12, fontWeight: 500, color: '#4f46e5', border: 'none', background: 'transparent', cursor: 'pointer' }}>Mark all read</button>
        </div>

        <div style={{ padding: '8px 12px', display: 'flex', gap: 4, borderBottom: '1px solid #f8fafc' }}>
          {['all', 'unread', 'security'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{ padding: '4px 12px', borderRadius: 8, fontSize: 11, fontWeight: 500, border: 'none', cursor: 'pointer', background: filter === f ? '#eef2ff' : 'transparent', color: filter === f ? '#4f46e5' : '#64748b', textTransform: 'capitalize' }}>{f}</button>
          ))}
        </div>

        {filtered.length === 0
          ? <div style={{ padding: 48, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>No notifications to show.</div>
          : filtered.map(n => {
            const tc = typeConfig[n.type] || typeConfig.pr
            return (
              <div key={n.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '14px 20px', borderBottom: '1px solid #f8fafc', background: !n.read ? '#fafbff' : 'transparent', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                onMouseLeave={e => e.currentTarget.style.background = !n.read ? '#fafbff' : 'transparent'}>
                <div style={{ width: 34, height: 34, borderRadius: '50%', background: tc.bg, color: tc.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                  {tc.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                    <span style={{ fontSize: 13, fontWeight: n.read ? 400 : 600, color: '#0f172a' }}>{n.title}</span>
                    {!n.read && <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#4f46e5', flexShrink: 0 }} />}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.5 }}>{n.body}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                    <span style={{ fontSize: 10, background: '#f1f5f9', color: '#475569', padding: '1px 6px', borderRadius: 4, fontFamily: 'monospace' }}>{n.repo}</span>
                    <span style={{ fontSize: 11, color: '#94a3b8' }}>{n.time}</span>
                  </div>
                </div>
                <button onClick={() => dismiss(n.id)}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 4, borderRadius: 4, flexShrink: 0 }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <X size={13} />
                </button>
              </div>
            )
          })}
      </div>
    </div>
  )
}
