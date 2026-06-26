import { useApi } from '../hooks/useApi'
import { getSummary, getTrends, getDistribution, getPRs } from '../lib/api'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts'
import { GitPullRequest, Bug, Shield, Zap, TrendingUp, TrendingDown, ExternalLink } from 'lucide-react'

function MetricCard({ icon, label, value, change, up, gradient, sub }) {
  return (
    <div style={{ borderRadius: 16, padding: 20, background: gradient, boxShadow: '0 4px 20px rgba(0,0,0,0.08)', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -24, right: -24, width: 96, height: 96, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>{icon}</div>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, color: '#fff', background: 'rgba(255,255,255,0.25)', borderRadius: 20, padding: '3px 10px' }}>
            {up ? <TrendingUp size={10} /> : <TrendingDown size={10} />} {change}
          </span>
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, color: '#fff', lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: 500, marginTop: 4 }}>{label}</div>
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.2)' }}>{sub}</div>
      </div>
    </div>
  )
}

const statusColors = { open: '#10b981', merged: '#8b5cf6', closed: '#64748b', draft: '#94a3b8' }
const verdictColors = { approved: '#10b981', changes: '#d97706', critical: '#dc2626' }

export default function Overview({ onSelectPR }) {
  const { data: summary, loading: sl } = useApi(getSummary)
  const { data: trends, loading: tl } = useApi(() => getTrends(14))
  const { data: dist } = useApi(getDistribution)
  const { data: prs, loading: pl } = useApi(() => getPRs(0, 5))

  const cards = summary ? [
    { icon: <GitPullRequest size={16} />, label: 'PRs Reviewed', value: summary.total_prs, change: '+12.4%', up: true, gradient: 'linear-gradient(135deg,#4f46e5,#6366f1)', sub: `${summary.total_reviews} total file reviews` },
    { icon: <Bug size={16} />, label: 'Bugs Detected', value: summary.total_issues, change: '-8.2%', up: false, gradient: 'linear-gradient(135deg,#f59e0b,#fbbf24)', sub: `${summary.high_severity} high severity` },
    { icon: <Shield size={16} />, label: 'Critical Reviews', value: summary.critical_count, change: '-23.5%', up: false, gradient: 'linear-gradient(135deg,#ef4444,#f87171)', sub: `${summary.changes_count} need changes` },
    { icon: <Zap size={16} />, label: 'AI Reviews', value: summary.total_reviews, change: '+31.7%', up: true, gradient: 'linear-gradient(135deg,#10b981,#34d399)', sub: `${summary.approved_count} approved` },
  ] : []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Metric cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
        {sl ? Array(4).fill(0).map((_, i) => <div key={i} style={{ height: 140, borderRadius: 16, background: '#e2e8f0', animation: 'pulse 1.5s infinite' }} />) :
          cards.map((c, i) => <MetricCard key={i} {...c} />)}
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gap: 20, gridTemplateColumns: '1fr 280px' }}>
        <div style={{ borderRadius: 16, padding: 20, background: '#fff', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>Review Trends</div>
          <div style={{ fontSize: 12, color: '#64748b', marginBottom: 16 }}>Daily activity — last 14 days</div>
          {tl ? <div style={{ height: 200, background: '#f8fafc', borderRadius: 8 }} /> : (
            <ResponsiveContainer width="100%" height={200}>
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
          )}
        </div>
        <div style={{ borderRadius: 16, padding: 20, background: '#fff', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>Issue Types</div>
          <div style={{ fontSize: 12, color: '#64748b', marginBottom: 16 }}>Breakdown this month</div>
          {dist && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <ResponsiveContainer width={120} height={120}>
                <PieChart>
                  <Pie data={dist} cx="50%" cy="50%" innerRadius={34} outerRadius={52} paddingAngle={3} dataKey="value" strokeWidth={0}>
                    {dist.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1 }}>
                {(dist || []).map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                    <span style={{ flex: 1, fontSize: 11, color: '#64748b' }}>{item.name}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#0f172a' }}>{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent PRs */}
      <div style={{ borderRadius: 16, overflow: 'hidden', background: '#fff', border: '1px solid #e2e8f0' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9' }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Recent Pull Requests</div>
        </div>
        {pl ? <div style={{ padding: 20, color: '#94a3b8', fontSize: 13 }}>Loading…</div> :
          (prs || []).length === 0 ? <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>No PRs reviewed yet. Trigger your first review!</div> :
          (prs || []).map(pr => (
            <div key={pr.id} onClick={() => onSelectPR(pr.id)} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 20px', borderBottom: '1px solid #f8fafc', cursor: 'pointer' }}
              onMouseEnter={e => e.currentTarget.style.background = '#fafafa'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{pr.title}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{pr.repo_name} · by {pr.author}</div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 500, color: statusColors[pr.status] || '#94a3b8', background: (statusColors[pr.status] || '#94a3b8') + '18', padding: '2px 8px', borderRadius: 20 }}>{pr.status}</span>
              <ExternalLink size={13} color="#cbd5e1" />
            </div>
          ))}
      </div>
    </div>
  )
}
