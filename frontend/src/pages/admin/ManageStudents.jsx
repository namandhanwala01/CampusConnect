import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { userService } from '../../services'
import { formatDate, extractError } from '../../utils/helpers'
import { LoadingPage, EmptyState, DBWarning, Pagination, PageHeader } from '../../components/ui'
import { HiSearch, HiEye, HiUser } from 'react-icons/hi'
import toast from 'react-hot-toast'

export default function ManageStudents() {
  const [students, setStudents] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [dbError, setDbError] = useState(false)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [togglingId, setTogglingId] = useState(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    setDbError(false)
    try {
      const params = { page, limit: 15 }
      if (search) params.search = search
      const res = await userService.getAllStudents(params)
      setStudents(res.data.data)
      setPagination(res.data.pagination)
    } catch (err) {
      if (err?.response?.data?.dbStatus === 'disconnected') setDbError(true)
      else toast.error(extractError(err))
    } finally {
      setLoading(false)
    }
  }, [search, page])

  useEffect(() => { fetch() }, [fetch])

  const handleToggleStatus = async (id, name, isActive) => {
    if (!confirm(`${isActive ? 'Deactivate' : 'Activate'} ${name}?`)) return
    setTogglingId(id)
    try {
      await userService.toggleStatus(id)
      toast.success(`${name} ${isActive ? 'deactivated' : 'activated'}.`)
      fetch()
    } catch (err) {
      toast.error(extractError(err))
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <PageHeader title="Manage Students" subtitle={`${pagination?.total || 0} registered students`} />

      {dbError && <DBWarning />}

      {/* Search */}
      <div className="card p-4 mb-6">
        <form onSubmit={(e) => { e.preventDefault(); setSearch(searchInput); setPage(1) }} className="flex gap-3">
          <div className="flex-1 relative">
            <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input pl-9" placeholder="Search by name, email, or college..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
          </div>
          <button type="submit" className="btn-secondary px-4">Search</button>
          {search && <button type="button" onClick={() => { setSearch(''); setSearchInput(''); setPage(1) }} className="btn-secondary px-4 text-red-600">Clear</button>}
        </form>
      </div>

      {loading ? <LoadingPage /> : students.length === 0 ? (
        <EmptyState title="No students found" description="No students match your search." />
      ) : (
        <>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    {['Student', 'College / Degree', 'Year / CGPA', 'Skills', 'Joined', 'Status', 'Actions'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {students.map((student) => (
                    <tr key={student._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-sm font-semibold flex-shrink-0">
                            {student.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{student.name}</p>
                            <p className="text-xs text-gray-500">{student.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-gray-700">{student.profile?.college || '—'}</p>
                        <p className="text-xs text-gray-500">{student.profile?.degree} {student.profile?.branch && `· ${student.profile.branch}`}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-gray-700">Year {student.profile?.year || '—'}</p>
                        <p className="text-xs text-gray-500">CGPA: {student.profile?.cgpa || '—'}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {student.profile?.skills?.slice(0, 3).map((s) => (
                            <span key={s} className="px-1.5 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">{s}</span>
                          ))}
                          {(student.profile?.skills?.length || 0) > 3 && (
                            <span className="text-xs text-gray-400">+{student.profile.skills.length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">{formatDate(student.createdAt)}</td>
                      <td className="px-4 py-3">
                        <span className={`badge ${student.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {student.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Link to={`/admin/students/${student._id}`} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="View profile">
                            <HiEye className="text-base" />
                          </Link>
                          <button
                            onClick={() => handleToggleStatus(student._id, student.name, student.isActive)}
                            disabled={togglingId === student._id}
                            className={`text-xs px-2 py-1 rounded font-medium ${student.isActive ? 'text-red-600 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'} disabled:opacity-50`}
                          >
                            {togglingId === student._id ? '...' : student.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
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
    </div>
  )
}
