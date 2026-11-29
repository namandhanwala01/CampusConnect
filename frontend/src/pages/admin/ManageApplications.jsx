import { useState, useEffect, useCallback } from 'react'
import { applicationService } from '../../services'
import { formatDate, getStatusColor, getStatusLabel, getTypeColor, extractError } from '../../utils/helpers'
import { LoadingPage, EmptyState, DBWarning, Pagination, PageHeader, Modal } from '../../components/ui'
import toast from 'react-hot-toast'

const STATUSES = ['all', 'pending', 'under_review', 'shortlisted', 'accepted', 'rejected']

export default function ManageApplications() {
  const [applications, setApplications] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [dbError, setDbError] = useState(false)
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [selectedApp, setSelectedApp] = useState(null)
  const [updating, setUpdating] = useState(false)
  const [updateForm, setUpdateForm] = useState({ status: '', adminNote: '' })

  const fetch = useCallback(async () => {
    setLoading(true)
    setDbError(false)
    try {
      const params = { page, limit: 15 }
      if (statusFilter !== 'all') params.status = statusFilter
      const res = await applicationService.getAll(params)
      setApplications(res.data.data)
      setPagination(res.data.pagination)
    } catch (err) {
      if (err?.response?.data?.dbStatus === 'disconnected') setDbError(true)
      else toast.error(extractError(err))
    } finally {
      setLoading(false)
    }
  }, [statusFilter, page])

  useEffect(() => { fetch() }, [fetch])

  const openUpdateModal = (app) => {
    setSelectedApp(app)
    setUpdateForm({ status: app.status, adminNote: app.adminNote || '' })
  }

  const handleUpdateStatus = async (e) => {
    e.preventDefault()
    setUpdating(true)
    try {
      await applicationService.updateStatus(selectedApp._id, updateForm)
      toast.success('Application status updated.')
      setSelectedApp(null)
      fetch()
    } catch (err) {
      toast.error(extractError(err))
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <PageHeader title="Manage Applications" subtitle={`${pagination?.total || 0} total applications`} />

      {dbError && <DBWarning />}

      {/* Status filter */}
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
        <EmptyState title="No applications found" description="No applications match the current filter." />
      ) : (
        <>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    {['Student', 'Opportunity', 'College / Degree', 'Applied', 'Status', 'Actions'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {applications.map((app) => (
                    <tr key={app._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-gray-900">{app.student?.name}</p>
                        <p className="text-xs text-gray-500">{app.student?.email}</p>
                        {app.student?.profile?.cgpa && <p className="text-xs text-gray-400">CGPA: {app.student.profile.cgpa}</p>}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-gray-900">{app.opportunity?.title}</p>
                        <p className="text-xs text-gray-500">{app.opportunity?.company}</p>
                        {app.opportunity?.type && <span className={`badge ${getTypeColor(app.opportunity.type)} capitalize mt-1`}>{app.opportunity.type}</span>}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-gray-700">{app.student?.profile?.college || '—'}</p>
                        <p className="text-xs text-gray-500">{app.student?.profile?.degree} · Year {app.student?.profile?.year}</p>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">{formatDate(app.appliedAt)}</td>
                      <td className="px-4 py-3">
                        <span className={`badge ${getStatusColor(app.status)}`}>{getStatusLabel(app.status)}</span>
                      </td>
                      <td className="px-4 py-3">
                        {app.status !== 'withdrawn' && (
                          <button onClick={() => openUpdateModal(app)} className="text-xs text-primary-600 font-medium hover:underline">
                            Update Status
                          </button>
                        )}
                        {app.coverLetter && (
                          <button
                            onClick={() => alert(`Cover Letter:\n\n${app.coverLetter}`)}
                            className="text-xs text-gray-500 hover:underline block mt-1"
                          >
                            View Cover Letter
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      {/* Update Status Modal */}
      <Modal
        isOpen={!!selectedApp}
        onClose={() => setSelectedApp(null)}
        title="Update Application Status"
      >
        {selectedApp && (
          <form onSubmit={handleUpdateStatus} className="space-y-4">
            <div className="p-3 bg-gray-50 rounded-lg text-sm">
              <p className="font-medium text-gray-900">{selectedApp.student?.name}</p>
              <p className="text-gray-500">{selectedApp.opportunity?.title} at {selectedApp.opportunity?.company}</p>
            </div>
            <div>
              <label className="label">New Status</label>
              <select value={updateForm.status} onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })} className="input" required>
                <option value="pending">Pending</option>
                <option value="under_review">Under Review</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label className="label">Admin Note (Optional)</label>
              <textarea
                className="input resize-none"
                rows={3}
                placeholder="Add a note for this status change..."
                value={updateForm.adminNote}
                onChange={(e) => setUpdateForm({ ...updateForm, adminNote: e.target.value })}
              />
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setSelectedApp(null)} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" disabled={updating} className="btn-primary flex-1">
                {updating ? 'Updating...' : 'Update Status'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}
