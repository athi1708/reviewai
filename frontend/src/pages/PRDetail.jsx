import { useApi } from '../hooks/useApi'
import { getPR } from '../lib/api'
import { ArrowLeft, CheckCircle2, AlertTriangle, ShieldAlert, Zap, FileCode } from 'lucide-react'

const verdictConfig = {
  approved: { label: 'Approved',       color: '#10b981', bg: '#f0fdf4', border: '#bbf7d0', icon: <CheckCircle2 size={12} /> },
  changes:  { label: 'Changes Needed', color: '#d97706', bg: '#fffbeb', border: '#fde68a', icon: <AlertTriangle size={12} /> },
  critical: { label: 'Critical Issues',color: '#dc2626', bg: '#fef2f2', border: '#fecaca', icon: <ShieldAlert size={12} /> },
}

const issueTypeColors = {
  bug:         { color: '#d97706', bg: '#fffbeb', label: 'Bug' },
  security:    { color: '#dc2626', bg: '#fef2f2', label: 'Security' },
  performance: { color: '#0369a1', bg: '#f0f9ff', label: 'Perf' },
  style:       { color: '#7c3aed', bg: '#f5f3ff', label: 'Style' },
  docs:        { color: '#64748b', bg: '#f8fafc', label: 'Docs' },
}

const sevColor = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' }

export default function PRDetail({ prId, onBack }) {
  const { data: pr, loading, error } = useApi(() => getPR(prId), [prId])

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>Loading review…</div>
  if (error) return <div style={{ padding: 20, color: '#ef4444' }}>Error: {error}</div>
  if (!pr) return null

  const totalIssues = pr.reviews.reduce((acc, r) => acc + r.issues.length, 0)
  const overallVerdict = pr.reviews.some(r => r.verdict === 'critical') ? 'critical'
    : pr.reviews.some(r => r.verdict === 'changes') ? 'changes' : 'approved'
  const vc = verdictConfig[overallVerdict]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#4f46e5', background: 'transparent', border: 'none', cursor: 'pointer', width: 'fit-content', padding: 0 }}>
        <ArrowLeft size={14} /> Back to PRs
      </button>

      <div style={{ borderRadius: 16, padding: 20, background: '#fff', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 12, color: '#94a3b8', fontFamily: 'monospace' }}>#{pr.pr_number}</span>
              <span style={{ fontSize: 11, background: '#f1f5f9', color: '#475569', padding: '1px 8px', borderRadius: 6, fontFamily: 'monospace' }}>{pr.repo_name}</span>
            </div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', margin: 0 }}>{pr.title}</h2>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>by {pr.author} · {new Date(pr.created_at).toLocaleDateString()}</div>
          </div>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: vc.color, background: vc.bg, border: `1px solid ${vc.border}`, borderRadius: 20, padding: '5px 14px', flexShrink: 0 }}>
            {vc.icon} {vc.label}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
          {[
            { label: 'Files Reviewed', value: pr.reviews.length },
            { label: 'Issues Found',   value: totalIssues },
            { label: 'Lines Changed',  value: `+${pr.lines_added} / -${pr.lines_removed}` },
          ].map((stat, i) => (
            <div key={i} style={{ padding: '12px 16px', background: '#f8fafc', borderRadius: 10 }}>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{stat.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#0f172a' }}>{stat.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Per-file reviews */}
      {pr.reviews.length === 0
        ? <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8', background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0' }}>No file reviews yet.</div>
        : pr.reviews.map(review => {
          const vc2 = verdictConfig[review.verdict] || verdictConfig.approved
          return (
            <div key={review.id} style={{ borderRadius: 16, overflow: 'hidden', background: '#fff', border: '1px solid #e2e8f0' }}>
              {/* File header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                <FileCode size={15} color="#4f46e5" />
                <span style={{ flex: 1, fontSize: 13, fontWeight: 500, color: '#0f172a', fontFamily: 'monospace' }}>{review.filename}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, color: vc2.color, background: vc2.bg, border: `1px solid ${vc2.border}`, borderRadius: 20, padding: '2px 10px' }}>
                  {vc2.icon} {vc2.label}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Zap size={11} color="#4f46e5" />
                  <span style={{ fontSize: 11, color: '#64748b' }}>{review.confidence}% confidence</span>
                </div>
              </div>

              {/* Summary */}
              <div style={{ padding: '12px 16px', fontSize: 13, color: '#475569', borderBottom: review.issues.length ? '1px solid #f1f5f9' : 'none' }}>
                {review.summary || 'No summary available.'}
              </div>

              {/* Issues */}
              {review.issues.length > 0 && (
                <div style={{ padding: 12, display: 'grid', gap: 8 }}>
                  {review.issues.map(issue => {
                    const tc = issueTypeColors[issue.issue_type] || issueTypeColors.bug
                    return (
                      <div key={issue.id} style={{ borderRadius: 10, padding: '10px 14px', background: '#f8fafc', border: '1px solid #f1f5f9', borderLeft: `3px solid ${sevColor[issue.severity] || '#94a3b8'}` }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                          <span style={{ fontSize: 9, fontWeight: 700, color: tc.color, background: tc.bg, padding: '2px 7px', borderRadius: 4 }}>{tc.label}</span>
                          <span style={{ fontSize: 10, fontWeight: 600, color: sevColor[issue.severity] }}>{issue.severity?.toUpperCase()}</span>
                          {issue.line_number && <span style={{ fontSize: 10, color: '#94a3b8', fontFamily: 'monospace' }}>L{issue.line_number}</span>}
                        </div>
                        <div style={{ fontSize: 13, color: '#0f172a', marginBottom: issue.suggestion ? 8 : 0 }}>{issue.message}</div>
                        {issue.suggestion && (
                          <div style={{ borderRadius: 6, overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                            <div style={{ fontSize: 10, color: '#64748b', fontWeight: 500, padding: '4px 10px', background: '#f8fafc' }}>💡 Suggestion</div>
                            <div style={{ padding: '6px 10px', background: '#f0fdf4', fontSize: 11, fontFamily: 'monospace', color: '#15803d', whiteSpace: 'pre-wrap' }}>{issue.suggestion}</div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })
      }
    </div>
  )
}
