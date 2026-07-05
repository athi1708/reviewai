import { useState } from 'react'
import { Save, Key, Github, Bell, Shield, Zap, User, Check } from 'lucide-react'

function Section({ icon, title, sub, children }) {
  const Icon = icon
  return (
    <div style={{ borderRadius: 16, background: '#fff', border: '1px solid #e2e8f0', overflow: 'hidden', marginBottom: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', borderBottom: '1px solid #f1f5f9' }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={16} color="#4f46e5" />
        </div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>{title}</div>
          <div style={{ fontSize: 12, color: '#64748b' }}>{sub}</div>
        </div>
      </div>
      <div style={{ padding: 20 }}>{children}</div>
    </div>
  )
}

function Field({ label, hint, children }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>{label}</label>
      {hint && <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 6 }}>{hint}</div>}
      {children}
    </div>
  )
}

function Input({ value, onChange, placeholder, type = 'text', mono = false }) {
  const [focused, setFocused] = useState(false)
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        width: '100%', padding: '9px 14px', borderRadius: 10,
        border: `1.5px solid ${focused ? '#4f46e5' : '#e2e8f0'}`,
        fontSize: 13, color: '#0f172a', outline: 'none',
        boxSizing: 'border-box', background: '#fafafa',
        fontFamily: mono ? 'monospace' : 'inherit',
        transition: 'border-color 0.15s'
      }}
    />
  )
}

function Toggle({ value, onChange, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f8fafc' }}>
      <span style={{ fontSize: 13, color: '#374151' }}>{label}</span>
      <button onClick={() => onChange(!value)}
        style={{ width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer', background: value ? '#4f46e5' : '#e2e8f0', position: 'relative', transition: 'background 0.2s' }}>
        <div style={{ width: 18, height: 18, borderRadius: '50%', background: '#fff', position: 'absolute', top: 3, left: value ? 23 : 3, transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.15)' }} />
      </button>
    </div>
  )
}

function Select({ value, onChange, options }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      style={{ width: '100%', padding: '9px 14px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 13, color: '#0f172a', outline: 'none', background: '#fafafa', cursor: 'pointer' }}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  )
}

export default function SettingsPage({ user }) {
  const [saved, setSaved] = useState(false)

  // AI Settings
  const [groqKey, setGroqKey] = useState('')
  const [model, setModel] = useState('llama-3.3-70b-versatile')
  const [reviewLevel, setReviewLevel] = useState('standard')

  // GitHub Settings
  const [githubToken, setGithubToken] = useState('')
  const [webhookSecret, setWebhookSecret] = useState('')
  const [skipDraft, setSkipDraft] = useState(true)
  const [skipLockFiles, setSkipLockFiles] = useState(true)

  // Notifications
  const [notifyHigh, setNotifyHigh] = useState(true)
  const [notifyMerge, setNotifyMerge] = useState(false)
  const [notifyApproved, setNotifyApproved] = useState(true)
  const [emailNotify, setEmailNotify] = useState(false)

  // Profile
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div style={{ maxWidth: 720 }}>

      {/* Profile */}
      <Section icon={User} title="Profile" sub="Your personal account details">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Field label="Display Name">
            <Input value={name} onChange={setName} placeholder="Your name" />
          </Field>
          <Field label="Email">
            <Input value={email} onChange={setEmail} placeholder="you@example.com" type="email" />
          </Field>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, borderRadius: 10, background: '#f8fafc', border: '1px solid #f1f5f9' }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg,#4f46e5,#818cf8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: '#fff', fontWeight: 700 }}>AK</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{name}</div>
            <div style={{ fontSize: 12, color: '#64748b' }}>{email}</div>
          </div>
          <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 600, background: '#eef2ff', color: '#4f46e5', padding: '3px 10px', borderRadius: 20 }}>Pro Plan</span>
        </div>
      </Section>

      {/* AI Settings */}
      <Section icon={Zap} title="AI Configuration" sub="Configure Groq API and review behavior">
        <Field label="Groq API Key" hint="Get your free key at console.groq.com">
          <Input value={groqKey} onChange={setGroqKey} placeholder="gsk_••••••••••••••••••••" type="password" mono />
        </Field>
        <Field label="Model">
          <Select value={model} onChange={setModel} options={[
            { value: 'llama-3.3-70b-versatile', label: 'LLaMA 3.3 70B Versatile (Recommended)' },
            { value: 'llama-3.1-8b-instant',    label: 'LLaMA 3.1 8B Instant (Faster)' },
            { value: 'mixtral-8x7b-32768',      label: 'Mixtral 8x7B (Alternative)' },
          ]} />
        </Field>
        <Field label="Review Level" hint="Controls how strict the AI reviewer is">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
            {[
              { id: 'light',    label: 'Light',    desc: 'Critical only' },
              { id: 'standard', label: 'Standard', desc: 'Balanced' },
              { id: 'strict',   label: 'Strict',   desc: 'Everything' },
            ].map(r => (
              <button key={r.id} onClick={() => setReviewLevel(r.id)}
                style={{ padding: '10px 12px', borderRadius: 10, border: `2px solid ${reviewLevel === r.id ? '#4f46e5' : '#e2e8f0'}`, background: reviewLevel === r.id ? '#eef2ff' : '#fafafa', cursor: 'pointer', textAlign: 'left' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: reviewLevel === r.id ? '#4f46e5' : '#0f172a' }}>{r.label}</div>
                <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{r.desc}</div>
              </button>
            ))}
          </div>
        </Field>
      </Section>

      {/* GitHub Settings */}
      <Section icon={Github} title="GitHub Integration" sub="Connect ReviewAI to your repositories">
        <Field label="GitHub Token" hint="Needs repo and pull_requests permissions">
          <Input value={githubToken} onChange={setGithubToken} placeholder="ghp_•••••••••••••••••••••" type="password" mono />
        </Field>
        <Field label="Webhook Secret" hint="Used to verify GitHub webhook payloads">
          <Input value={webhookSecret} onChange={setWebhookSecret} placeholder="your-webhook-secret" mono />
        </Field>
        <div style={{ marginTop: 4 }}>
          <Toggle value={skipDraft} onChange={setSkipDraft} label="Skip draft pull requests" />
          <Toggle value={skipLockFiles} onChange={setSkipLockFiles} label="Skip lock files (.lock, package-lock.json)" />
        </div>

        {/* Webhook URL */}
        <div style={{ marginTop: 16, padding: 14, borderRadius: 10, background: '#f8fafc', border: '1px solid #f1f5f9' }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 6 }}>Webhook URL (add to your GitHub repo)</div>
          <div style={{ fontSize: 12, fontFamily: 'monospace', color: '#4f46e5', background: '#eef2ff', padding: '6px 10px', borderRadius: 6 }}>
            https://your-render-app.onrender.com/api/webhook/github
          </div>
        </div>
      </Section>

      {/* Notifications */}
      <Section icon={Bell} title="Notifications" sub="Choose what alerts you receive">
        <Toggle value={notifyHigh}     onChange={setNotifyHigh}     label="Notify on high severity issues" />
        <Toggle value={notifyApproved} onChange={setNotifyApproved} label="Notify when PR is approved" />
        <Toggle value={notifyMerge}    onChange={setNotifyMerge}    label="Notify when PR is merged" />
        <Toggle value={emailNotify}    onChange={setEmailNotify}    label="Email notifications" />
      </Section>

      {/* Security */}
      <Section icon={Shield} title="Security" sub="API keys and access control">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {[
            { label: 'API Keys', value: '2 active', color: '#10b981', bg: '#f0fdf4' },
            { label: 'Webhooks', value: '1 active', color: '#4f46e5', bg: '#eef2ff' },
            { label: 'Last Login', value: 'Today',   color: '#64748b', bg: '#f8fafc' },
            { label: 'Plan',      value: 'Pro',      color: '#f59e0b', bg: '#fffbeb' },
          ].map((s, i) => (
            <div key={i} style={{ padding: '12px 16px', borderRadius: 10, background: s.bg, border: '1px solid #f1f5f9' }}>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* Save Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingBottom: 40 }}>
        <button style={{ padding: '10px 20px', borderRadius: 10, fontSize: 13, fontWeight: 500, color: '#64748b', background: '#f8fafc', border: '1px solid #e2e8f0', cursor: 'pointer' }}>
          Cancel
        </button>
        <button onClick={handleSave}
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderRadius: 10, fontSize: 13, fontWeight: 600, background: saved ? '#10b981' : '#4f46e5', color: '#fff', border: 'none', cursor: 'pointer', transition: 'background 0.2s' }}>
          {saved ? <><Check size={14} /> Saved!</> : <><Save size={14} /> Save Settings</>}
        </button>
      </div>
    </div>
  )
}