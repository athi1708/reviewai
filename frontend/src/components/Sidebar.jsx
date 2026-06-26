import { useState } from 'react'
import { Home, GitPullRequest, BarChart3, Bell, Settings, Code2, Zap, GitBranch, ChevronDown, Play } from 'lucide-react'

const nav = [
  { id: 'overview',      icon: Home,          label: 'Overview' },
  { id: 'prs',           icon: GitPullRequest, label: 'Pull Requests', badge: null },
  { id: 'analytics',     icon: BarChart3,      label: 'Analytics' },
  { id: 'trigger',       icon: Play,           label: 'Trigger Review' },
  { id: 'notifications', icon: Bell,           label: 'Notifications', badge: 3 },
  { id: 'settings',      icon: Settings,       label: 'Settings' },
]

const repos = [
  { name: 'api-gateway',   branch: 'main',       status: 'healthy' },
  { name: 'frontend-app',  branch: 'develop',    status: 'warning' },
  { name: 'auth-service',  branch: 'main',       status: 'healthy' },
  { name: 'data-pipeline', branch: 'feature/ml', status: 'critical' },
]

const sc = { healthy: '#10b981', warning: '#f59e0b', critical: '#ef4444' }

export default function Sidebar({ active, onChange }) {
  const [reposOpen, setReposOpen] = useState(true)

  return (
    <aside style={{ width: 220, flexShrink: 0, display: 'flex', flexDirection: 'column', height: '100%', background: 'linear-gradient(180deg,#1e1b4b 0%,#312e81 100%)' }}>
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
              {item.badge && <span style={{ fontSize: 10, background: 'rgba(129,140,248,0.3)', color: '#fff', borderRadius: 20, padding: '1px 6px' }}>{item.badge}</span>}
            </button>
          )
        })}

        {/* Repos */}
        <div style={{ paddingTop: 16 }}>
          <button onClick={() => setReposOpen(o => !o)}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 6, padding: '4px 12px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 10, color: '#7c8db8', letterSpacing: '0.08em' }}>
            <ChevronDown size={11} color="#7c8db8" style={{ transform: reposOpen ? '' : 'rotate(-90deg)', transition: 'transform 0.15s' }} />
            <span style={{ fontWeight: 600, textTransform: 'uppercase' }}>Repositories</span>
          </button>
          {reposOpen && repos.map(r => (
            <button key={r.name}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 12, color: '#a5b4fc', background: 'transparent', textAlign: 'left' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: sc[r.status], flexShrink: 0 }} />
              <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.name}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 2, fontSize: 10, color: '#6272a4' }}>
                <GitBranch size={9} />{r.branch}
              </span>
            </button>
          ))}
        </div>
      </nav>

      {/* User */}
      <div style={{ padding: 12, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#818cf8,#a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#fff', fontWeight: 700 }}>AK</div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#fff' }}>Alex Kim</div>
            <div style={{ fontSize: 10, color: '#818cf8' }}>Pro Plan</div>
          </div>
        </div>
      </div>
    </aside>
  )
}
