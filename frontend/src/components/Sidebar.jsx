import { useState, useEffect } from 'react'
import { Home, GitPullRequest, BarChart3, Bell, Settings, Zap, ChevronDown, Play, LogOut, Users } from 'lucide-react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || '/api'
const ADMIN_EMAIL = 'athithyaa178@gmail.com'

export default function Sidebar({ active, onChange, user, onLogout, isAdmin }) {
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const r = await axios.get(`${API}/notifications/unread-count`)
        setUnreadCount(r.data.count)
      } catch (e) {}
    }
    fetchCount()
    const interval = setInterval(fetchCount, 15000)
    return () => clearInterval(interval)
  }, [])

  // Build nav — Users only visible to admin
  const nav = [
    { id: 'overview',      icon: Home,           label: 'Overview' },
    { id: 'prs',           icon: GitPullRequest,  label: 'Pull Requests' },
    { id: 'analytics',     icon: BarChart3,       label: 'Analytics' },
    { id: 'trigger',       icon: Play,            label: 'Trigger Review' },
    { id: 'notifications', icon: Bell,            label: 'Notifications', badge: unreadCount },
    ...(isAdmin ? [{ id: 'users', icon: Users, label: 'Users', adminBadge: true }] : []),
    { id: 'settings',      icon: Settings,        label: 'Settings' },
  ]

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U'

  return (
    <aside style={{ width: 220, flexShrink: 0, display: 'flex', flexDirection: 'column', height: '100%', background: 'linear-gradient(180deg,#1e1b4b 0%,#312e81 100%)', position: 'relative' }}>

      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg,#818cf8,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Zap size={15} color="#fff" />
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>ReviewAI</div>
          <div style={{ fontSize: 10, color: '#a5b4fc' }}>PR Intelligence</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '12px 12px 0' }}>
        {nav.map(item => {
          const isActive = active === item.id
          const Icon = item.icon
          return (
            <button key={item.id} onClick={() => onChange(item.id)}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '7px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, background: isActive ? 'rgba(255,255,255,0.15)' : 'transparent', color: isActive ? '#fff' : '#a5b4fc', marginBottom: 2, textAlign: 'left' }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.08)' }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent' }}
            >
              <Icon size={15} color={isActive ? '#c7d2fe' : '#818cf8'} />
              <span style={{ flex: 1, fontWeight: 500 }}>{item.label}</span>

              {/* Unread notification badge */}
              {item.badge > 0 && (
                <span style={{ fontSize: 10, background: '#ef4444', color: '#fff', borderRadius: 20, padding: '1px 6px', minWidth: 18, textAlign: 'center' }}>
                  {item.badge}
                </span>
              )}

              {/* Admin badge */}
              {item.adminBadge && (
                <span style={{ fontSize: 9, fontWeight: 700, background: 'rgba(251,191,36,0.25)', color: '#fbbf24', borderRadius: 4, padding: '1px 5px' }}>
                  ADMIN
                </span>
              )}
            </button>
          )
        })}

        {/* Admin section divider */}
        {isAdmin && (
          <div style={{ margin: '12px 12px 4px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 8 }}>
            <div style={{ fontSize: 10, color: '#fbbf24', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.8 }}>
              Admin Area
            </div>
          </div>
        )}
      </nav>

      {/* User with dropdown */}
      <div style={{ padding: 12, borderTop: '1px solid rgba(255,255,255,0.08)', position: 'relative' }}>
        <button onClick={() => setShowUserMenu(s => !s)}
          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, background: 'transparent', border: 'none', cursor: 'pointer', padding: '6px 8px', borderRadius: 8 }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#818cf8,#a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#fff', fontWeight: 700, flexShrink: 0 }}>
            {initials}
          </div>
          <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.name || 'User'}
              </div>
              {isAdmin && (
                <span style={{ fontSize: 8, fontWeight: 700, background: 'rgba(251,191,36,0.25)', color: '#fbbf24', borderRadius: 4, padding: '1px 4px', flexShrink: 0 }}>
                  ADMIN
                </span>
              )}
            </div>
            <div style={{ fontSize: 10, color: '#818cf8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.email || ''}
            </div>
          </div>
          <ChevronDown size={12} color="#818cf8" style={{ transform: showUserMenu ? 'rotate(180deg)' : '', transition: 'transform 0.15s', flexShrink: 0 }} />
        </button>

        {/* Dropdown menu */}
        {showUserMenu && (
          <div style={{ position: 'absolute', bottom: '100%', left: 12, right: 12, marginBottom: 4, background: '#1e1b4b', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.3)', zIndex: 50 }}>

            {/* User info */}
            <div style={{ padding: '10px 14px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#fff' }}>{user?.name}</div>
              <div style={{ fontSize: 10, color: '#818cf8', marginTop: 2 }}>{user?.email}</div>
              {isAdmin && (
                <div style={{ marginTop: 4 }}>
                  <span style={{ fontSize: 9, fontWeight: 700, background: 'rgba(251,191,36,0.2)', color: '#fbbf24', borderRadius: 4, padding: '2px 6px' }}>
                    ADMIN
                  </span>
                </div>
              )}
            </div>

            {/* Settings */}
            <button onClick={() => { onChange('settings'); setShowUserMenu(false) }}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 13, color: '#c7d2fe', textAlign: 'left' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <Settings size={14} color="#818cf8" /> Settings
            </button>

            {/* Admin panel link — only for admin */}
            {isAdmin && (
              <button onClick={() => { onChange('users'); setShowUserMenu(false) }}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 13, color: '#fbbf24', textAlign: 'left' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(251,191,36,0.08)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <Users size={14} color="#fbbf24" /> Manage Users
              </button>
            )}

            <div style={{ height: 1, background: 'rgba(255,255,255,0.08)' }} />

            {/* Logout */}
            <button onClick={() => { onLogout(); setShowUserMenu(false) }}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 13, color: '#f87171', textAlign: 'left' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(248,113,113,0.1)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <LogOut size={14} color="#f87171" /> Log out
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}