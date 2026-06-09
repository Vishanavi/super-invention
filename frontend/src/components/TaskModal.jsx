import { useState, useEffect } from 'react'

export default function TaskModal({ task, onClose, onSave, loading }) {
  const [form, setForm] = useState({ title: '', description: '', status: 'pending' })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (task) setForm({ title: task.title, description: task.description || '', status: task.status })
  }, [task])

  const validate = () => {
    const e = {}
    if (!form.title.trim()) e.title = 'Title is required'
    else if (form.title.trim().length < 2) e.title = 'Title must be at least 2 characters'
    else if (form.title.trim().length > 100) e.title = 'Title cannot exceed 100 characters'
    if (form.description.length > 500) e.description = 'Description cannot exceed 500 characters'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = () => {
    if (!validate()) return
    onSave(form)
  }

  const handleKey = (e) => { if (e.key === 'Escape') onClose() }

  return (
    <div className="modal-overlay" onClick={onClose} onKeyDown={handleKey}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{task ? '✏️  Edit Task' : '＋  New Task'}</h2>
          <button className="modal-close" onClick={onClose} title="Close">×</button>
        </div>

        <div className="form-group">
          <label>Title *</label>
          <input
            className={`form-control${errors.title ? ' error-field' : ''}`}
            placeholder="e.g. Implement authentication"
            value={form.title}
            onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
            autoFocus
          />
          {errors.title && <p className="field-error">{errors.title}</p>}
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            className={`form-control${errors.description ? ' error-field' : ''}`}
            placeholder="Add some details (optional)"
            value={form.description}
            onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            rows={3}
            style={{ resize: 'vertical', minHeight: 80 }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
            {errors.description
              ? <p className="field-error">{errors.description}</p>
              : <span />
            }
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {form.description.length}/500
            </span>
          </div>
        </div>

        <div className="form-group">
          <label>Status</label>
          <select
            className="form-control"
            value={form.status}
            onChange={e => setForm(p => ({ ...p, status: e.target.value }))}
          >
            <option value="pending">⏳ Pending</option>
            <option value="in-progress">🔵 In Progress</option>
            <option value="completed">✅ Completed</option>
          </select>
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn-submit" onClick={handleSubmit} disabled={loading}>
            {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Saving…</> : (task ? 'Save Changes' : 'Create Task')}
          </button>
        </div>
      </div>
    </div>
  )
}