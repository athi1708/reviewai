import { useState } from 'react'
import { Search, Bell, Settings, ChevronDown } from 'lucide-react'

export default function TopNav({ onNotif }) {
  const [focused, setFocused] = useState(false)
  return (
    <header style={{ height: 56, display: 'flex', alignItems: 'center', gap: 16, padding: '0 20px', background: '#fff', borderBottom: '1px solid #e2e8f0', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderRadius: 8, padding: '0 12px', height: 32, border: `1.5px solid ${focused ? '#4f46e5' : '#e2e8f0'}`, background: focused ? '#fff' : '#f8fafc', width: focused ? 300 : 240, transition: 'all 0.2s' }}>
        <Search size={13} color="#94a3b8" />
        <input type="text" placeholder="Search PRs, repos, issues…"
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: 12, color: '#0f172a' }} />
        <kbd style={{ fontSize: 10, background: '#f1f5f9', color: '#94a3b8', border: '1px solid #e2e8f0', borderRadius: 4, padding: '1px 5px' }}>⌘K</kbd>
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <button onClick={onNotif} style={{ position: 'relative', width: 32, height: 32, borderRadius: 8, border: 'none', cursor: 'pointer', background: 'transparent', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
          <Bell size={16} />
          <span style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderRadius: '50%', background: '#ef4444', border: '2px solid #fff' }} />
        </button>
        <button style={{ width: 32, height: 32, borderRadius: 8, border: 'none', cursor: 'pointer', background: 'transparent', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
          <Settings size={16} />
        </button>
        <div style={{ width: 1, height: 20, background: '#e2e8f0', margin: '0 4px' }} />
        <button style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 8, border: 'none', cursor: 'pointer', background: 'transparent' }}
          onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
          <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'linear-gradient(135deg,#4f46e5,#818cf8)', fontSize: 9, color: '#fff', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>AK</div>
          <span style={{ fontSize: 13, color: '#0f172a', fontWeight: 500 }}>Alex Kim</span>
          <ChevronDown size={12} color="#94a3b8" />
        </button>
      </div>
    </header>
  )
}
