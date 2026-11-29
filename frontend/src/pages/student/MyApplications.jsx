import { useState, useEffect, useCallback } from 'react'
import { applicationService } from '../../services'
import { formatDate, getStatusColor, getStatusLabel, getTypeColor, extractError } from '../../utils/helpers'
import { LoadingPage, EmptyState, DBWarning, Pagination } from '../../components/ui'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

const STATUSES = ['all', 'pending', 'under_review', 'shortlisted', 'accepted', 'rejected', 'withdrawn']

export default function MyApplications() {
  const [applications, setApplications] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [dbError, setDbError] = useState(false)
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [withdrawing, setWithdrawing] = useState(null)

  const fetchApplications = useCallback(async () => {
    setLoading(true)
    setDbError(false)
    try {
      const params = { page, limit: 10 }
      if (statusFilter !== 'all') params.status = statusFilter
      const res = await applicationService.getMyApplications(params)
      setApplications(res.data.data)
      setPagination(res.data.pagination)
    } catch (err) {
      if (err?.response?.data?.dbStatus === 'disconnected') setDbError(true)
      else toast.error(extractError(err))
    } finally {
      setLoading(false)
    }
  }, [statusFilter, page])

  useEffect(() => { fetchApplications() }, [fetchApplications])

  const handleWithdraw = async (id) => {
    if (!confirm('Are you sure you want to withdraw this application?')) return
    setWithdrawing(id)
    try {
      await applicationService.withdraw(id)
      toast.success('Application withdrawn.')
      fetchApplications()
    } catch (err) {
      toast.error(extractError(err))
    } finally {
      setWithdrawing(null)
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Applications</h1>
        <p className="text-gray-500 mt-1">Track the status of all your applications.</p>
      </div>

      {dbError && <DBWarning />}

      {/* Status filter tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => { setStatusFilter(s); setPage(1) }}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              statusFilter === s ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-600 border-gray-300 hover:border-primary-400'
            }`}
          >
            {s === 'all' ? 'All' : getStatusLabel(s)}
          </button>
        ))}
      </div>

      {loading ? <LoadingPage /> : applications.length === 0 ? (
        <EmptyState
          title="No applications found"
          description={statusFilter !== 'all' ? `No ${getStatusLabel(statusFilter).toLowerCase()} applications.` : 'You haven\'t applied to any opportunities yet.'}
          action={<Link to="/dashboard/opportunities" className="btn-primary mt-2">Browse Opportunities</Link>}
        />
      ) : (
        <>
          <div className="space-y-3">
            {applications.map((app) => (
              <div key={app._id} className="card p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-11 h-11 bg-blue-50 rounded-lg flex items-center justify-center text-2xl flex-shrink-0">
                  {app.opportunity?.type === 'internship' ? '🎓' : '💼'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900">{app.opportunity?.title || 'Opportunity deleted'}</p>
                  <div className="flex flex-wrap gap-3 mt-1">
                    <span className="text-sm text-gray-500">{app.opportunity?.company}</span>
                    {app.opportunity?.type && <span className={`badge ${getTypeColor(app.opportunity.type)} capitalize`}>{app.opportunity.type}</span>}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Applied: {formatDate(app.appliedAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`badge ${getStatusColor(app.status)}`}>{getStatusLabel(app.status)}</span>
                  {['pending', 'under_review'].includes(app.status) && (
                    <button
                      onClick={() => handleWithdraw(app._id)}
                      disabled={withdrawing === app._id}
                      className="text-xs text-red-600 hover:underline disabled:opacity-50"
                    >
                      {withdrawing === app._id ? 'Withdrawing...' : 'Withdraw'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
