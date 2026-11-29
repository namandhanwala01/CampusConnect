import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { opportunityService } from '../../services'
import { formatDate, getTypeColor, daysUntil, extractError } from '../../utils/helpers'
import { LoadingPage, EmptyState, DBWarning, Pagination } from '../../components/ui'
import { HiSearch, HiFilter, HiLocationMarker } from 'react-icons/hi'
import toast from 'react-hot-toast'

const TYPES = ['all', 'internship', 'job', 'part-time', 'freelance', 'research']
const LOCATION_TYPES = ['all', 'onsite', 'remote', 'hybrid']

export default function BrowseOpportunities() {
  const [opportunities, setOpportunities] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [dbError, setDbError] = useState(false)
  const [filters, setFilters] = useState({ search: '', type: 'all', locationType: 'all' })
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')

  const fetchOpportunities = useCallback(async () => {
    setLoading(true)
    setDbError(false)
    try {
      const params = { page, limit: 9 }
      if (filters.search) params.search = filters.search
      if (filters.type !== 'all') params.type = filters.type
      if (filters.locationType !== 'all') params.locationType = filters.locationType

      const res = await opportunityService.getAll(params)
      setOpportunities(res.data.data)
      setPagination(res.data.pagination)
    } catch (err) {
      if (err?.response?.data?.dbStatus === 'disconnected') setDbError(true)
      else toast.error(extractError(err))
    } finally {
      setLoading(false)
    }
  }, [filters, page])

  useEffect(() => { fetchOpportunities() }, [fetchOpportunities])

  const handleSearch = (e) => {
    e.preventDefault()
    setFilters({ ...filters, search: searchInput })
    setPage(1)
  }

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value })
    setPage(1)
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Browse Opportunities</h1>
        <p className="text-gray-500 mt-1">Find internships, jobs, and more from top companies.</p>
      </div>

      {dbError && <DBWarning />}

      {/* Search & Filters */}
      <div className="card p-4 mb-6">
        <form onSubmit={handleSearch} className="flex gap-3 mb-4">
          <div className="flex-1 relative">
            <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="input pl-9"
              placeholder="Search by title, company, skill..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-primary px-6">Search</button>
        </form>

        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <HiFilter className="text-gray-400" />
            <span className="text-sm text-gray-500">Filter:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {TYPES.map((t) => (
              <button
                key={t}
                onClick={() => handleFilterChange('type', t)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  filters.type === t
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-gray-600 border-gray-300 hover:border-primary-400'
                }`}
              >
                {t === 'all' ? 'All Types' : t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {LOCATION_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => handleFilterChange('locationType', t)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  filters.locationType === t
                    ? 'bg-green-600 text-white border-green-600'
                    : 'bg-white text-gray-600 border-gray-300 hover:border-green-400'
                }`}
              >
                {t === 'all' ? 'All Locations' : t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <LoadingPage />
      ) : opportunities.length === 0 ? (
        <EmptyState
          title="No opportunities found"
          description="Try adjusting your search filters."
          action={
            <button onClick={() => { setFilters({ search: '', type: 'all', locationType: 'all' }); setSearchInput('') }} className="btn-secondary mt-2">
              Clear Filters
            </button>
          }
        />
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-4">{pagination?.total || opportunities.length} opportunities found</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {opportunities.map((opp) => (
              <OpportunityCard key={opp._id} opportunity={opp} />
            ))}
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}

function OpportunityCard({ opportunity: opp }) {
  const days = daysUntil(opp.deadline)
  const isUrgent = days <= 7

  return (
    <Link to={`/dashboard/opportunities/${opp._id}`} className="card p-5 hover:shadow-md transition-shadow flex flex-col">
      <div className="flex items-start justify-between mb-3">
        <div className="w-11 h-11 bg-gray-100 rounded-lg flex items-center justify-center text-2xl">
          {opp.type === 'internship' ? '🎓' : opp.type === 'research' ? '🔬' : '💼'}
        </div>
        <span className={`badge ${getTypeColor(opp.type)} capitalize`}>{opp.type}</span>
      </div>

      <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">{opp.title}</h3>
      <p className="text-sm text-gray-500 mb-3">{opp.company}</p>

      <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
        <HiLocationMarker className="flex-shrink-0" />
        {opp.location} · <span className="capitalize">{opp.locationType}</span>
      </div>

      {(opp.stipend || opp.salary) && (
        <p className="text-xs font-medium text-green-700 mb-3">💰 {opp.stipend || opp.salary}</p>
      )}

      <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100">
        <span className={`text-xs font-medium ${isUrgent ? 'text-red-600' : 'text-gray-500'}`}>
          {days > 0 ? `${days}d left` : 'Deadline passed'}
        </span>
        <span className="text-xs text-gray-400">{opp.openings} opening{opp.openings !== 1 ? 's' : ''}</span>
      </div>
    </Link>
  )
}
