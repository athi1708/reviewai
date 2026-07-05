import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import TopNav from './components/TopNav'
import LoginPage from './pages/LoginPage'
import Overview from './pages/Overview'
import PRsPage from './pages/PRsPage'
import PRDetail from './pages/PRDetail'
import AnalyticsPage from './pages/AnalyticsPage'
import TriggerPage from './pages/TriggerPage'
import NotificationsPage from './pages/NotificationsPage'
import SettingsPage from './pages/SettingsPage'
import UsersPage from './pages/UsersPage'

const ADMIN_EMAIL = 'athithyaa178@gmail.com'

const sectionMeta = {
  overview:      { title: 'Dashboard',      sub: 'AI-powered review insights across all repositories' },
  prs:           { title: 'Pull Requests',  sub: 'Track and manage pull requests across your organization' },
  analytics:     { title: 'Analytics',      sub: 'Deep dive into review metrics and trends' },
  trigger:       { title: 'Trigger Review', sub: 'Manually trigger an AI review for any PR' },
  notifications: { title: 'Notifications',  sub: 'Stay informed on reviews and activity' },
  users:         { title: 'Users',          sub: 'Manage registered accounts' },
  settings:      { title: 'Settings',       sub: 'Configure ReviewAI for your team' },
}

export default function App() {
  const [user, setUser] = useState(() => {
    // Restore user from localStorage on page reload
    try {
      const saved = localStorage.getItem('reviewai_user')
      return saved ? JSON.parse(saved) : null
    } catch { return null }
  })
  const [active, setActive] = useState('overview')
  const [selectedPR, setSelectedPR] = useState(null)

  const handleLogin = (userData) => {
    // Save user to localStorage so it persists on reload
    localStorage.setItem('reviewai_user', JSON.stringify(userData))
    setUser(userData)
  }

  if (!user) return <LoginPage onLogin={handleLogin} />

  const isAdmin = user?.email === ADMIN_EMAIL

  const handleSection = (id) => {
    if (id === 'users' && !isAdmin) return
    setActive(id)
    if (!['prs', 'overview'].includes(id)) setSelectedPR(null)
  }

  const handleSelectPR = (id) => {
    setSelectedPR(id)
    setActive('prs')
  }

  const handleLogout = () => {
    localStorage.removeItem('reviewai_user')
    setUser(null)
    setActive('overview')
    setSelectedPR(null)
  }

  const meta = sectionMeta[active] || sectionMeta.overview

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100%', overflow: 'hidden', fontFamily: "'Inter', system-ui, sans-serif" }}>
      <Sidebar active={active} onChange={handleSection} user={user} onLogout={handleLogout} isAdmin={isAdmin} />

      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0, overflow: 'hidden' }}>
        <TopNav
          onNotif={() => handleSection('notifications')}
          onSettings={() => handleSection('settings')}
          user={user}
          onLogout={handleLogout}
        />

        <main style={{ flex: 1, overflowY: 'auto', background: '#f1f5f9', padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.4px' }}>{meta.title}</h1>
              <p style={{ fontSize: 13, color: '#64748b', margin: '2px 0 0' }}>{meta.sub}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 10, background: '#fff', border: '1px solid #e2e8f0' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }} />
                <span style={{ fontSize: 12, fontWeight: 500, color: '#10b981' }}>AI Active</span>
              </div>
              <button
                onClick={() => handleSection('trigger')}
                style={{ padding: '7px 16px', borderRadius: 10, fontSize: 12, fontWeight: 600, background: '#4f46e5', color: '#fff', border: 'none', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.background = '#4338ca'}
                onMouseLeave={e => e.currentTarget.style.background = '#4f46e5'}
              >
                + Trigger Review
              </button>
            </div>
          </div>

          {active === 'overview'      && <Overview onSelectPR={handleSelectPR} />}
          {active === 'prs' && !selectedPR && <PRsPage onSelectPR={handleSelectPR} />}
          {active === 'prs' && selectedPR  && <PRDetail prId={selectedPR} onBack={() => setSelectedPR(null)} />}
          {active === 'analytics'     && <AnalyticsPage />}
          {active === 'trigger'       && <TriggerPage />}
          {active === 'notifications' && <NotificationsPage />}
          {active === 'settings'      && <SettingsPage user={user} />}
          {active === 'users' && (
            isAdmin ? <UsersPage /> : (
              <div style={{ padding: 60, textAlign: 'center', background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>🔒</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>Admin Only</div>
                <div style={{ fontSize: 13, color: '#64748b' }}>You don't have permission to view this page.</div>
              </div>
            )
          )}
        </main>
      </div>
    </div>
  )
}