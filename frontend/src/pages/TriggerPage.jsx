import { useState } from 'react'
import { triggerReview } from '../lib/api'
import { Zap, CheckCircle2, AlertCircle, Loader } from 'lucide-react'

export default function TriggerPage() {
  const [repo, setRepo] = useState('')
  const [prNumber, setPrNumber] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleSubmit = async () => {
    if (!repo.trim() || !prNumber.trim()) return
    setLoading(true)
    setResult(null)
    setError(null)
    try {
      const data = await triggerReview(repo.trim(), parseInt(prNumber))
      setResult(data)
    } catch (e) {
      setError(e?.response?.data?.detail || e.message || 'Failed to trigger review')
    } finally {
      setLoading(false)
    }
  }

  const verdictColors = { approved: '#10b981', changes: '#d97706', critical: '#dc2626' }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 640 }}>
      <div style={{ borderRadius: 16, padding: 24, background: '#fff', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={18} color="#4f46e5" />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Trigger AI Review</div>
            <div style={{ fontSize: 12, color: '#64748b' }}>Run Groq LLaMA 3 review on any GitHub PR</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Repository</label>
            <input
              value={repo}
              onChange={e => setRepo(e.target.value)}
              placeholder="owner/repo-name"
              style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 13, color: '#0f172a', outline: 'none', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = '#4f46e5'}
              onBlur={e => e.target.style.borderColor = '#e2e8f0'}
            />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>PR Number</label>
            <input
              value={prNumber}
              onChange={e => setPrNumber(e.target.value)}
              placeholder="42"
              type="number"
              style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 13, color: '#0f172a', outline: 'none', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = '#4f46e5'}
              onBlur={e => e.target.style.borderColor = '#e2e8f0'}
            />
          </div>
          <button
            onClick={handleSubmit}
            disabled={loading || !repo.trim() || !prNumber.trim()}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px 24px', borderRadius: 10, fontSize: 14, fontWeight: 600, background: loading ? '#a5b4fc' : '#4f46e5', color: '#fff', border: 'none', cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? <><Loader size={15} style={{ animation: 'spin 1s linear infinite' }} /> Reviewing…</> : <><Zap size={15} /> Run AI Review</>}
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div style={{ borderRadius: 12, padding: 16, background: '#fef2f2', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: 10 }}>
          <AlertCircle size={16} color="#dc2626" />
          <span style={{ fontSize: 13, color: '#dc2626' }}>{error}</span>
        </div>
      )}

      {/* Result */}
      {result && (
        <div style={{ borderRadius: 16, padding: 20, background: '#fff', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <CheckCircle2 size={18} color="#10b981" />
            <span style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Review Complete</span>
            <span style={{ fontSize: 12, color: '#64748b' }}>{result.files_reviewed} files reviewed</span>
          </div>
          {(result.reviews || []).map((r, i) => (
            <div key={i} style={{ marginBottom: 12, padding: 14, borderRadius: 10, background: '#f8fafc', border: '1px solid #f1f5f9', borderLeft: `3px solid ${verdictColors[r.verdict] || '#94a3b8'}` }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 500, color: '#0f172a', fontFamily: 'monospace' }}>{r.filename}</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: verdictColors[r.verdict] }}>{r.verdict?.toUpperCase()}</span>
              </div>
              <div style={{ fontSize: 12, color: '#64748b' }}>{r.summary}</div>
              {r.issues?.length > 0 && (
                <div style={{ marginTop: 8, fontSize: 11, color: '#94a3b8' }}>{r.issues.length} issue{r.issues.length > 1 ? 's' : ''} found</div>
              )}
            </div>
          ))}
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
