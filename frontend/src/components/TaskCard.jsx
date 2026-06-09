const STATUS_MAP = {
  'pending':     { cls: 'badge-pending',  label: 'Pending',     dot: '⏳' },
  'in-progress': { cls: 'badge-progress', label: 'In Progress', dot: '🔵' },
  'completed':   { cls: 'badge-done',     label: 'Completed',   dot: '✅' },
}

const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default function TaskCard({ task, onEdit, onDelete }) {
  const st = STATUS_MAP[task.status] || STATUS_MAP.pending
  return (
    <div className="task-card">
      <div className="task-card-top">
        <p className="task-title">{task.title}</p>
        <span className={`badge ${st.cls}`}>{st.dot} {st.label}</span>
      </div>
      {task.description && <p className="task-desc">{task.description}</p>}
      <div className="task-footer">
        <span className="task-date">📅 {formatDate(task.createdAt)}</span>
        <div className="task-actions">
          <button className="btn btn-icon" onClick={() => onEdit(task)} title="Edit">✏️</button>
          <button className="btn btn-danger-ghost" onClick={() => onDelete(task)} title="Delete">🗑️</button>
        </div>
      </div>
    </div>
  )
}