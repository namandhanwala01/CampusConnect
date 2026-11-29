import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { opportunityService } from '../../services'
import { formatDate, getStatusColor, getTypeColor, getStatusLabel, extractError, daysUntil } from '../../utils/helpers'
import { LoadingPage, EmptyState, DBWarning, Pagination, PageHeader } from '../../components/ui'
import { HiPlus, HiPencil, HiTrash, HiSearch } from 'react-icons/hi'
import toast from 'react-hot-toast'

export default function ManageOpportunities() {
  const [opportunities, setOpportunities] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [dbError, setDbError] = useState(false)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [deleting, setDeleting] = useState(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    setDbError(false)
    try {
      const params = { page, limit: 10 }
      if (search) params.search = search
      if (statusFilter !== 'all') params.status = statusFilter
      const res = await opportunityService.getAll(params)
      setOpportunities(res.data.data)
      setPagination(res.data.pagination)
    } catch (err) {
      if (err?.response?.data?.dbStatus === 'disconnected') setDbError(true)
      else toast.error(extractError(err))
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter, page])

  useEffect(() => { fetch() }, [fetch])

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete "${title}"? This will also delete all its applications.`)) return
    setDeleting(id)
    try {
      await opportunityService.delete(id)
      toast.success('Opportunity deleted.')
      fetch()
    } catch (err) {
      toast.error(extractError(err))
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title="Manage Opportunities"
        subtitle={`${pagination?.total || 0} total opportunities`}
        action={
          <Link to="/admin/opportunities/create" className="btn-primary">
            <HiPlus /> Post Opportunity
          </Link>
        }
      />

      {dbError && <DBWarning />}

      {/* Filters */}
      <div className="card p-4 mb-6 flex flex-col sm:flex-row gap-3">
        <form onSubmit={(e) => { e.preventDefault(); setSearch(searchInput); setPage(1) }} className="flex flex-1 gap-2">
          <div className="flex-1 relative">
            <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input pl-9" placeholder="Search..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
          </div>
          <button type="submit" className="btn-secondary px-4">Search</button>
        </form>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }} className="input w-auto">
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="closed">Closed</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {loading ? <LoadingPage /> : opportunities.length === 0 ? (
        <EmptyState title="No opportunities found" action={<Link to="/admin/opportunities/create" className="btn-primary mt-2">Post First Opportunity</Link>} />
      ) : (
        <>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    {['Title / Company', 'Type', 'Location', 'Deadline', 'Apps', 'Status', 'Actions'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {opportunities.map((opp) => {
                    const days = daysUntil(opp.deadline)
                    return (
                      <tr key={opp._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium text-gray-900">{opp.title}</p>
                          <p className="text-xs text-gray-500">{opp.company}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`badge ${getTypeColor(opp.type)} capitalize`}>{opp.type}</span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {opp.location}<br />
                          <span className="text-xs capitalize text-gray-400">{opp.locationType}</span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {formatDate(opp.deadline)}
                          <br />
                          <span className={`text-xs ${days <= 7 ? 'text-red-500' : 'text-gray-400'}`}>
                            {days > 0 ? `${days}d left` : 'Expired'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900 text-center">{opp.applicationCount || 0}</td>
                        <td className="px-4 py-3">
                          <span className={`badge ${getStatusColor(opp.status)}`}>{getStatusLabel(opp.status)}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Link to={`/admin/opportunities/${opp._id}/edit`} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded">
                              <HiPencil className="text-base" />
                            </Link>
                            <button
                              onClick={() => handleDelete(opp._id, opp.title)}
                              disabled={deleting === opp._id}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded disabled:opacity-50"
                            >
                              <HiTrash className="text-base" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
