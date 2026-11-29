import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { dashboardService } from '../../services'
import { formatDate, getStatusColor, getStatusLabel, extractError } from '../../utils/helpers'
import { LoadingPage, StatCard, DBWarning, EmptyState } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { HiBriefcase, HiDocumentText, HiCheckCircle, HiXCircle } from 'react-icons/hi'
import toast from 'react-hot-toast'

export default function StudentDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [dbError, setDbError] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await dashboardService.getStudentDashboard()
        setData(res.data.data)
      } catch (err) {
        if (err?.response?.data?.dbStatus === 'disconnected') {
          setDbError(true)
        } else {
          toast.error(extractError(err))
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <LoadingPage />

  return (
    <div className="p-6 lg:p-8">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
        <p className="text-gray-500 mt-1">Track your applications and explore new opportunities.</p>
      </div>

      {dbError && <DBWarning />}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Applied" value={data?.stats?.totalApplications ?? '—'} icon="📝" color="blue" />
        <StatCard title="Pending" value={data?.stats?.pendingApplications ?? '—'} icon="⏳" color="yellow" />
        <StatCard title="Accepted" value={data?.stats?.acceptedApplications ?? '—'} icon="✅" color="green" />
        <StatCard title="Rejected" value={data?.stats?.rejectedApplications ?? '—'} icon="❌" color="red" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <div className="card">
          <div className="flex items-center justify-between p-5 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900">Recent Applications</h2>
            <Link to="/dashboard/applications" className="text-xs text-primary-600 hover:underline">View all →</Link>
          </div>
          {!data?.recentApplications?.length ? (
            <EmptyState title="No applications yet" description="Start applying to opportunities!" />
          ) : (
            <div className="divide-y divide-gray-100">
              {data.recentApplications.map((app) => (
                <div key={app._id} className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
                    <HiBriefcase className="text-primary-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{app.opportunity?.title}</p>
                    <p className="text-xs text-gray-500">{app.opportunity?.company}</p>
                  </div>
                  <span className={`badge ${getStatusColor(app.status)}`}>{getStatusLabel(app.status)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* New Opportunities */}
        <div className="card">
          <div className="flex items-center justify-between p-5 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900">New Opportunities</h2>
            <Link to="/dashboard/opportunities" className="text-xs text-primary-600 hover:underline">Browse all →</Link>
          </div>
          {!data?.newOpportunities?.length ? (
            <EmptyState title="No opportunities right now" description="Check back soon!" />
          ) : (
            <div className="divide-y divide-gray-100">
              {data.newOpportunities.map((opp) => (
                <Link to={`/dashboard/opportunities/${opp._id}`} key={opp._id} className="p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors block">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-xl">
                    {opp.type === 'internship' ? '🎓' : '💼'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{opp.title}</p>
                    <p className="text-xs text-gray-500">{opp.company} · Deadline: {formatDate(opp.deadline)}</p>
                  </div>
                  <span className="badge bg-blue-100 text-blue-800 capitalize">{opp.type}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
