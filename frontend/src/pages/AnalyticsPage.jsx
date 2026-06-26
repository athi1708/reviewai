import { useApi } from '../hooks/useApi'
import { getSummary, getTrends, getDistribution, getRepoHealth } from '../lib/api'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts'

export function AnalyticsPage() {
  const { data: summary } = useApi(getSummary)
  const { data: trends } = useApi(() => getTrends(30))
  const { data: dist } = useApi(getDistribution)
  const { data: repos } = useApi(getRepoHealth)

  function healthColor(s) { return s >= 85 ? '#10b981' : s >= 65 ? '#f59e0b' : '#ef4444' }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Summary stats */}
      {summary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
          {[
            { label: 'Total Issues', value: summary.total_issues, color: '#f59e0b' },
            { label: 'High Severity', value: summary.high_severity, color: '#ef4444' },
            { label: 'Approved Reviews', value: summary.approved_count, color: '#10b981' },
          ].map((s, i) => (
            <div key={i} style={{ borderRadius: 14, padding: 20, background: '#fff', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 6 }}>{s.label}</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Trends */}
      <div style={{ borderRadius: 16, padding: 20, background: '#fff', border: '1px solid #e2e8f0' }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>30-Day Review Trends</div>
        <div style={{ fontSize: 12, color: '#64748b', marginBottom: 16 }}>Daily reviews, bugs, and security issues</div>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={trends || []} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip />
            <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 11 }} />
            <Line type="monotone" dataKey="reviews" stroke="#4f46e5" strokeWidth={2.5} dot={false} />
            <Line type="monotone" dataKey="bugs" stroke="#f59e0b" strokeWidth={2.5} dot={false} />
            <Line type="monotone" dataKey="security" stroke="#ef4444" strokeWidth={2.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Distribution + Repo Health */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div style={{ borderRadius: 16, padding: 20, background: '#fff', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 16 }}>Issue Distribution</div>
          {dist && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <ResponsiveContainer width={140} height={140}>
                <PieChart>
                  <Pie data={dist} cx="50%" cy="50%" innerRadius={42} outerRadius={62} paddingAngle={3} dataKey="value" strokeWidth={0}>
                    {dist.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1 }}>
                {dist.map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                    <span style={{ flex: 1, fontSize: 12, color: '#64748b' }}>{item.name}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={{ borderRadius: 16, padding: 20, background: '#fff', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 16 }}>Repository Health</div>
          {(repos || []).map(repo => {
            const hc = healthColor(repo.health_score)
            const circ = 2 * Math.PI * 16
            const dash = (repo.health_score / 100) * circ
            return (
              <div key={repo.id} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div style={{ position: 'relative', width: 40, height: 40, flexShrink: 0 }}>
                  <svg width="40" height="40" viewBox="0 0 40 40">
                    <circle cx="20" cy="20" r="16" fill="none" stroke="#f1f5f9" strokeWidth="3.5" />
                    <circle cx="20" cy="20" r="16" fill="none" stroke={hc} strokeWidth="3.5" strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" transform="rotate(-90 20 20)" />
                  </svg>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 800, color: hc }}>{repo.health_score}</div>
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{repo.name}</div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>{repo.branch}</div>
                </div>
              </div>
            )
          })}
          {(!repos || repos.length === 0) && <div style={{ fontSize: 13, color: '#94a3b8' }}>No repositories tracked yet.</div>}
        </div>
      </div>
    </div>
  )
}

export default AnalyticsPage
