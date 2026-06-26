import { useApi } from '../hooks/useApi'
import { getPRs } from '../lib/api'
import { ExternalLink, GitPullRequest, GitMerge, Clock, CheckCircle2, XCircle, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'

const statusConfig = {
  open:   { icon: <GitPullRequest size={11} />, color: '#10b981', bg: '#f0fdf4', label: 'Open' },
  merged: { icon: <GitMerge size={11} />,       color: '#8b5cf6', bg: '#faf5ff', label: 'Merged' },
  closed: { icon: <XCircle size={11} />,         color: '#64748b', bg: '#f8fafc', label: 'Closed' },
  draft:  { icon: <Clock size={11} />,           color: '#94a3b8', bg: '#f8fafc', label: 'Draft' },
}

export default function PRsPage({ onSelectPR }) {
  const { data: prs, loading, error, refetch } = useApi(() => getPRs(0, 30))
  const [sortDir, setSortDir] = useState('desc')

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>Loading pull requests…</div>
  if (error) return <div style={{ padding: 20, color: '#ef4444', fontSize: 13 }}>Error: {error}</div>
  if (!prs?.length) return (
    <div style={{ borderRadius: 16, padding: 60, background: '#fff', border: '1px solid #e2e8f0', textAlign: 'center' }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>🤖</div>
      <div style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>No pull requests yet</div>
      <div style={{ fontSize: 13, color: '#64748b' }}>Trigger your first AI review to see results here.</div>
    </div>
  )

  const sorted = [...prs].sort((a, b) => sortDir === 'desc'
    ? new Date(b.updated_at) - new Date(a.updated_at)
    : new Date(a.updated_at) - new Date(b.updated_at))

  return (
    <div style={{ borderRadius: 16, overflow: 'hidden', background: '#fff', border: '1px solid #e2e8f0' }}>
      <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9' }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Pull Requests</div>
          <div style={{ fontSize: 12, color: '#64748b' }}>{prs.filter(p => p.status === 'open').length} open · {prs.filter(p => p.status === 'merged').length} merged</div>
        </div>
        <button onClick={refetch} style={{ fontSize: 12, fontWeight: 500, color: '#4f46e5', background: '#eef2ff', border: '1px solid #e0e7ff', borderRadius: 8, padding: '5px 14px', cursor: 'pointer' }}>Refresh</button>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              {['#', 'Title', 'Repo', 'Status', 'Diff', 'Updated', ''].map((col, i) => (
                <th key={i} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #f1f5f9' }}>
                  {col === 'Updated'
                    ? <span style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }} onClick={() => setSortDir(d => d === 'asc' ? 'desc' : 'asc')}>
                        Updated {sortDir === 'asc' ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
                      </span>
                    : col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map(pr => {
              const sc = statusConfig[pr.status] || statusConfig.open
              return (
                <tr key={pr.id} onClick={() => onSelectPR(pr.id)}
                  style={{ cursor: 'pointer', borderBottom: '1px solid #f8fafc' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '10px 16px', fontSize: 12, color: '#94a3b8', fontFamily: 'monospace' }}>#{pr.pr_number}</td>
                  <td style={{ padding: '10px 16px', maxWidth: 260 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{pr.title}</div>
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>by {pr.author}</div>
                  </td>
                  <td style={{ padding: '10px 16px' }}>
                    <span style={{ fontSize: 11, background: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: 6, fontFamily: 'monospace' }}>{pr.repo_name?.split('/')[1] || pr.repo_name}</span>
                  </td>
                  <td style={{ padding: '10px 16px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 500, color: sc.color, background: sc.bg, borderRadius: 20, padding: '2px 8px', width: 'fit-content' }}>
                      {sc.icon} {sc.label}
                    </span>
                  </td>
                  <td style={{ padding: '10px 16px', fontSize: 11, fontFamily: 'monospace' }}>
                    <span style={{ color: '#10b981' }}>+{pr.lines_added}</span>
                    <span style={{ color: '#cbd5e1', margin: '0 3px' }}>/</span>
                    <span style={{ color: '#ef4444' }}>-{pr.lines_removed}</span>
                  </td>
                  <td style={{ padding: '10px 16px', fontSize: 12, color: '#94a3b8' }}>{new Date(pr.updated_at).toLocaleDateString()}</td>
                  <td style={{ padding: '10px 16px' }}>
                    <ExternalLink size={13} color="#cbd5e1" />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
