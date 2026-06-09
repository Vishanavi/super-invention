import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { getTasks, createTask, updateTask, deleteTask } from '../services/task.service'
import TaskCard from '../components/TaskCard'
import TaskModal from '../components/TaskModal'
import ConfirmModal from '../components/ConfirmModal'
import ToastContainer, { toast } from '../components/Toast'

const useDebounce = (value, delay) => {
  const [dv, setDv] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDv(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return dv
}

export default function Dashboard() {
  const { user, logout } = useAuth()

  // Tasks state
  const [tasks, setTasks] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // Filters
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [sortOrder, setSortOrder] = useState('desc')
  const [page, setPage] = useState(1)

  // Modals
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [editTask, setEditTask] = useState(null)
  const [confirmTask, setConfirmTask] = useState(null)

  const debouncedSearch = useDebounce(search, 400)

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 9, sortOrder, sortBy: 'createdAt' }
      if (statusFilter) params.status = statusFilter
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim()
      const { data } = await getTasks(params)
      setTasks(data.data.tasks)
      setPagination(data.data.pagination)
    } catch {
      toast.error('Failed to load tasks.')
    } finally {
      setLoading(false)
    }
  }, [page, statusFilter, debouncedSearch, sortOrder])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  // Reset to page 1 when filters change
  useEffect(() => { setPage(1) }, [statusFilter, debouncedSearch, sortOrder])

  const handleSave = async (formData) => {
    setSaving(true)
    try {
      if (editTask) {
        await updateTask(editTask._id, formData)
        toast.success('Task updated!')
      } else {
        await createTask(formData)
        toast.success('Task created!')
      }
      closeTaskModal()
      fetchTasks()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save task.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirmTask) return
    setDeleting(true)
    try {
      await deleteTask(confirmTask._id)
      toast.success('Task deleted.')
      setConfirmTask(null)
      fetchTasks()
    } catch {
      toast.error('Failed to delete task.')
    } finally {
      setDeleting(false)
    }
  }

  const openCreate = () => { setEditTask(null); setShowTaskModal(true) }
  const openEdit = (task) => { setEditTask(task); setShowTaskModal(true) }
  const closeTaskModal = () => { setShowTaskModal(false); setEditTask(null) }

  // Stats
  const total = pagination.total ?? 0
  const counts = tasks.reduce((a, t) => {
    a[t.status] = (a[t.status] || 0) + 1
    return a
  }, {})

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'

  return (
    <div className="dashboard">
      <ToastContainer />

      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-brand">
          <div className="logo-icon">✓</div>
          TaskFlow
        </div>
        <div className="navbar-user">
          <div className="user-pill">
            <div className="user-avatar">{initials}</div>
            <span>{user?.name}</span>
          </div>
          <button className="btn-logout" onClick={logout}>Sign out</button>
        </div>
      </nav>

      <main className="dashboard-main">
        {/* Header */}
        <div className="page-header">
          <div>
            <h1>My Tasks</h1>
            <p>
              {total === 0 ? 'No tasks yet — create one to get started'
                : `${total} task${total !== 1 ? 's' : ''} total`}
            </p>
          </div>
          <button className="btn-new-task" onClick={openCreate}>＋ New Task</button>
        </div>

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon all">📋</div>
            <div>
              <p className="stat-label">Total</p>
              <p className="stat-value">{total}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon pending">⏳</div>
            <div>
              <p className="stat-label">Pending</p>
              <p className="stat-value">{counts['pending'] || 0}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon progress">🔵</div>
            <div>
              <p className="stat-label">In Progress</p>
              <p className="stat-value">{counts['in-progress'] || 0}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon done">✅</div>
            <div>
              <p className="stat-label">Completed</p>
              <p className="stat-value">{counts['completed'] || 0}</p>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="toolbar">
          <div className="search-wrap">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              className="search-input" placeholder="Search tasks…"
              value={search} onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="pending">⏳ Pending</option>
            <option value="in-progress">🔵 In Progress</option>
            <option value="completed">✅ Completed</option>
          </select>
          <select className="filter-select" value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </select>
        </div>

        {/* Content */}
        {loading ? (
          <div className="loading-overlay">
            <div className="spinner" />
            <p className="loading-text">Loading tasks…</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              {search || statusFilter ? '🔍' : '📝'}
            </div>
            <h3>
              {search || statusFilter ? 'No tasks match your filters' : 'No tasks yet'}
            </h3>
            <p>
              {search || statusFilter
                ? 'Try adjusting your search or filter'
                : 'Create your first task to get started'}
            </p>
            {!search && !statusFilter && (
              <button className="btn-new-task" onClick={openCreate}>＋ Create Task</button>
            )}
          </div>
        ) : (
          <>
            <div className="tasks-grid">
              {tasks.map(task => (
                <TaskCard
                  key={task._id} task={task}
                  onEdit={openEdit} onDelete={setConfirmTask}
                />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="pagination">
                <button
                  className="page-btn" disabled={!pagination.hasPrevPage}
                  onClick={() => setPage(p => p - 1)}>← Prev</button>
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(n => (
                  <button
                    key={n} className={`page-btn${n === page ? ' active' : ''}`}
                    onClick={() => setPage(n)}>{n}</button>
                ))}
                <button
                  className="page-btn" disabled={!pagination.hasNextPage}
                  onClick={() => setPage(p => p + 1)}>Next →</button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Modals */}
      {showTaskModal && (
        <TaskModal
          task={editTask}
          onClose={closeTaskModal}
          onSave={handleSave}
          loading={saving}
        />
      )}
      {confirmTask && (
        <ConfirmModal
          taskTitle={confirmTask.title}
          onClose={() => setConfirmTask(null)}
          onConfirm={handleDelete}
          loading={deleting}
        />
      )}
    </div>
  )
}
