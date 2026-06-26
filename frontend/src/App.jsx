import { useState } from 'react'
import Sidebar from './components/Sidebar'
import TopNav from './components/TopNav'
import SettingsPage from './pages/SettingsPage'
import Overview from './pages/Overview'
import PRsPage from './pages/PRsPage'
import PRDetail from './pages/PRDetail'
import AnalyticsPage from './pages/AnalyticsPage'
import TriggerPage from './pages/TriggerPage'
import NotificationsPage from './pages/NotificationsPage'

const sectionMeta = {
  overview:      { title: 'Dashboard',      sub: 'AI-powered review insights across all repositories' },
  prs:           { title: 'Pull Requests',  sub: 'Track and manage pull requests across your organization' },
  analytics:     { title: 'Analytics',      sub: 'Deep dive into review metrics and trends' },
  trigger:       { title: 'Trigger Review', sub: 'Manually trigger an AI review for any PR' },
  notifications: { title: 'Notifications',  sub: 'Stay informed on reviews and activity' },
  settings:      { title: 'Settings',       sub: 'Configure ReviewAI for your team' },
}

export default function App() {
  const [active, setActive] = useState('overview')
  const [selectedPR, setSelectedPR] = useState(null)

  const handleSection = (id) => {
    setActive(id)
    if (!['prs', 'overview'].includes(id)) setSelectedPR(null)
  }

  const handleSelectPR = (id) => {
    setSelectedPR(id)
    setActive('prs')
  }

  const meta = sectionMeta[active] || sectionMeta.overview

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100%', overflow: 'hidden', fontFamily: "'Inter', system-ui, sans-serif" }}>
      <Sidebar active={active} onChange={handleSection} />

      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0, overflow: 'hidden' }}>
        <TopNav onNotif={() => handleSection('notifications')} />

        <main style={{ flex: 1, overflowY: 'auto', background: '#f1f5f9', padding: 20 }}>
          {/* Page header */}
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

          {/* Pages */}
          {active === 'overview' && <Overview onSelectPR={handleSelectPR} />}
          {active === 'prs' && !selectedPR && <PRsPage onSelectPR={handleSelectPR} />}
          {active === 'prs' && selectedPR && <PRDetail prId={selectedPR} onBack={() => setSelectedPR(null)} />}
          {active === 'analytics' && <AnalyticsPage />}
          {active === 'trigger' && <TriggerPage />}
          {active === 'notifications' && <NotificationsPage />}
          {active ===  'settings' && <SettingsPage />}
        </main>
      </div>
    </div>
  )
}
