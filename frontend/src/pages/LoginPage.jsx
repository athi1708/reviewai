import { useState } from 'react'
import { Zap, Mail, Lock, Eye, EyeOff, AlertCircle, Loader, User } from 'lucide-react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || "/api";

console.log("VITE_API_URL =", import.meta.env.VITE_API_URL);
console.log("API =", API);
console.log("Register URL =", `${API}/auth/register`);
console.log("Login URL =", `${API}/auth/login`);

export default function LoginPage({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async () => {
    if (loading) return
    setError(null)

    // Validations
    if (mode === 'register') {
      if (!name || name.trim().length === 0) {
        setError('Please enter your full name')
        return
      }
    }
    if (!email || email.trim().length === 0) {
      setError('Please enter your email')
      return
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      if (mode === 'register') {
        // Create account first
        await axios.post(`${API}/auth/register`, {
          name: name.trim(),
          email: email.toLowerCase().trim(),
          password: password.slice(0, 72)
        })
      }
      // Then login
      const res = await axios.post(`${API}/auth/login`, {
        email: email.toLowerCase().trim(),
        password: password.slice(0, 72)
      })
      onLogin(res.data)
    } catch (err) {
      const msg = err?.response?.data?.detail
      if (msg === 'Email already registered') {
        setError('This email is already registered. Please sign in instead.')
      } else if (msg === 'Invalid email or password') {
        setError('Wrong email or password. Please try again.')
      } else {
        setError(msg || 'Something went wrong. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const switchMode = (m) => {
    setMode(m)
    setError(null)
    setName('')
    setEmail('')
    setPassword('')
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'Inter', system-ui, sans-serif" }}>

      {/* Left branding — hidden on small screens */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px 80px', background: 'linear-gradient(135deg,#1e1b4b 0%,#312e81 60%,#4f46e5 100%)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 48 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={24} color="#fff" />
          </div>
          <div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#fff' }}>ReviewAI</div>
            <div style={{ fontSize: 13, color: '#a5b4fc' }}>PR Intelligence Platform</div>
          </div>
        </div>
        <h1 style={{ fontSize: 38, fontWeight: 800, color: '#fff', lineHeight: 1.2, margin: '0 0 20px' }}>
          AI-powered code<br />reviews in seconds
        </h1>
        <p style={{ fontSize: 15, color: '#c7d2fe', lineHeight: 1.7, maxWidth: 400 }}>
          ReviewAI uses Groq LLaMA 3 to automatically review your GitHub pull requests — catching bugs, security issues, and style problems instantly.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 40 }}>
          {['Instant AI reviews on every PR', 'Security vulnerability detection', 'Real-time notifications', 'Free with Groq API'].map((f, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: '#a5b4fc', fontSize: 11 }}>✓</span>
              </div>
              <span style={{ fontSize: 14, color: '#c7d2fe' }}>{f}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right form */}
      <div style={{ width: 480, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, background: '#fff' }}>
        <div style={{ width: '100%', maxWidth: 360 }}>

          {/* Mode toggle */}
          <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: 10, padding: 4, marginBottom: 32 }}>
            <button
              onClick={() => switchMode('login')}
              style={{ flex: 1, padding: '9px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, background: mode === 'login' ? '#fff' : 'transparent', color: mode === 'login' ? '#0f172a' : '#64748b', boxShadow: mode === 'login' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none', transition: 'all 0.15s' }}>
              Sign In
            </button>
            <button
              onClick={() => switchMode('register')}
              style={{ flex: 1, padding: '9px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, background: mode === 'register' ? '#fff' : 'transparent', color: mode === 'register' ? '#0f172a' : '#64748b', boxShadow: mode === 'register' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none', transition: 'all 0.15s' }}>
              Create Account
            </button>
          </div>

          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p style={{ fontSize: 13, color: '#64748b', margin: '0 0 28px' }}>
            {mode === 'login' ? 'Sign in to your ReviewAI account' : 'Start reviewing PRs with AI today'}
          </p>

          {/* Name — register only */}
          {mode === 'register' && (
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>
                Full Name
              </label>
              <div style={{ position: 'relative' }}>
                <User size={14} color="#94a3b8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Athithya S"
                  autoComplete="off"
                  style={{ width: '100%', padding: '11px 14px 11px 38px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 13, color: '#0f172a', outline: 'none', boxSizing: 'border-box', background: '#fff' }}
                  onFocus={e => e.target.style.borderColor = '#4f46e5'}
                  onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>
              Email address
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={14} color="#94a3b8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="off"
                style={{ width: '100%', padding: '11px 14px 11px 38px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 13, color: '#0f172a', outline: 'none', boxSizing: 'border-box', background: '#fff' }}
                onFocus={e => e.target.style.borderColor = '#4f46e5'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={14} color="#94a3b8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleSubmit() }}
                placeholder="••••••••"
                autoComplete="off"
                style={{ width: '100%', padding: '11px 40px 11px 38px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 13, color: '#0f172a', outline: 'none', boxSizing: 'border-box', background: '#fff' }}
                onFocus={e => e.target.style.borderColor = '#4f46e5'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
              <button
                onClick={() => setShowPass(s => !s)}
                type="button"
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 4 }}>
                {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Minimum 6 characters</div>
          </div>

          {/* Error message */}
          {error && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '10px 14px', borderRadius: 10, background: '#fef2f2', border: '1px solid #fecaca', marginBottom: 16 }}>
              <AlertCircle size={13} color="#dc2626" style={{ marginTop: 1, flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: '#dc2626', lineHeight: 1.5 }}>{error}</span>
            </div>
          )}

          {/* Submit button */}
          <div
            onClick={handleSubmit}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 8, padding: '13px', borderRadius: 10, fontSize: 14, fontWeight: 600,
              background: loading ? '#818cf8' : '#4f46e5', color: '#fff',
              cursor: loading ? 'not-allowed' : 'pointer',
              userSelect: 'none', boxSizing: 'border-box',
              transition: 'background 0.15s'
            }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#4338ca' }}
            onMouseLeave={e => { if (!loading) e.currentTarget.style.background = '#4f46e5' }}
          >
            {loading
              ? <><Loader size={15} style={{ animation: 'spin 1s linear infinite' }} /> {mode === 'login' ? 'Signing in…' : 'Creating account…'}</>
              : mode === 'login' ? 'Sign in' : 'Create account'
            }
          </div>

          <div style={{ textAlign: 'center', marginTop: 20, fontSize: 12, color: '#94a3b8' }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <span
              onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
              style={{ color: '#4f46e5', fontWeight: 600, cursor: 'pointer' }}>
              {mode === 'login' ? 'Create one' : 'Sign in'}
            </span>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}