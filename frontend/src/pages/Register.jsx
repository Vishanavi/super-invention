import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    else if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email'
    if (!form.password) e.password = 'Password is required'
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters'
    else if (!/\d/.test(form.password)) e.password = 'Password must contain at least one number'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    setApiError('')
    if (!validate()) return
    setLoading(true)
    try {
      await register(form)
      navigate('/dashboard')
    } catch (err) {
      setApiError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const set = (k) => (e) => {
    setForm(p => ({ ...p, [k]: e.target.value }))
    setErrors(p => ({ ...p, [k]: '' }))
    setApiError('')
  }

  const pwdStrength = () => {
    const p = form.password
    if (!p) return null
    if (p.length < 4) return { label: 'Weak', color: 'var(--danger)', w: '33%' }
    if (p.length < 6 || !/\d/.test(p)) return { label: 'Fair', color: 'var(--warning)', w: '66%' }
    return { label: 'Strong', color: 'var(--success)', w: '100%' }
  }
  const strength = pwdStrength()

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">✓</div>
          <span>TaskFlow</span>
        </div>
        <h1>Create account</h1>
        <p className="subtitle">Start managing your tasks today</p>

        {apiError && <div className="error-banner">⚠ {apiError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text" className={`form-control${errors.name ? ' error-field' : ''}`}
              placeholder="John Doe" value={form.name}
              onChange={set('name')} autoComplete="name" autoFocus
            />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email" className={`form-control${errors.email ? ' error-field' : ''}`}
              placeholder="you@example.com" value={form.email}
              onChange={set('email')} autoComplete="email"
            />
            {errors.email && <p className="field-error">{errors.email}</p>}
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password" className={`form-control${errors.password ? ' error-field' : ''}`}
              placeholder="Min 6 chars, include a number" value={form.password}
              onChange={set('password')} autoComplete="new-password"
            />
            {strength && (
              <div style={{ marginTop: 6 }}>
                <div style={{ height: 4, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: strength.w, background: strength.color, borderRadius: 99, transition: 'width 0.3s' }} />
                </div>
                <p style={{ fontSize: '0.75rem', color: strength.color, marginTop: 3 }}>{strength.label} password</p>
              </div>
            )}
            {errors.password && <p className="field-error">{errors.password}</p>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading
              ? <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Creating account…</>
              : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}