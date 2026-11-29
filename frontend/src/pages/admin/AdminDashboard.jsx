import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { dashboardService } from '../../services'
import { formatDate, getStatusColor, getStatusLabel, extractError } from '../../utils/helpers'
import { LoadingPage, StatCard, DBWarning, EmptyState } from '../../components/ui'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts'
import toast from 'react-hot-toast'

const PIE_COLORS = ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444', '#6b7280']

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [dbError, setDbError] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await dashboardService.getAdminStats()
        setData(res.data.data)
      } catch (err) {
        if (err?.response?.data?.dbStatus === 'disconnected') setDbError(true)
        else toast.error(extractError(err))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <LoadingPage />

  const pieData = data?.applicationsByStatus?.map((s) => ({
    name: getStatusLabel(s._id),
    value: s.count,
  })) || []

  const barData = data?.monthlyApplications?.map((m) => ({
    month: `${m._id.month}/${m._id.year}`,
    applications: m.count,
  })) || []

  const typeData = data?.opportunitiesByType?.map((t) => ({
    type: t._id,
    count: t.count,
  })) || []
  // typeData reserved for future "opportunities by type" chart

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white bg-gray-800 -mx-6 lg:-mx-8 -mt-6 lg:-mt-8 px-6 lg:px-8 pt-8 pb-6 rounded-b-none" style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 100%)' }}>
          Admin Dashboard
        </h1>
      </div>

      {dbError && <DBWarning />}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Students" value={data?.stats?.totalStudents ?? '—'} icon="🎓" color="blue" />
        <StatCard title="Total Opportunities" value={data?.stats?.totalOpportunities ?? '—'} icon="💼" color="purple" />
        <StatCard title="Total Applications" value={data?.stats?.totalApplications ?? '—'} icon="📝" color="green" />
        <StatCard title="Pending Review" value={data?.stats?.pendingApplications ?? '—'} icon="⏳" color="yellow" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        <StatCard title="Active Opportunities" value={data?.stats?.activeOpportunities ?? '—'} icon="🟢" color="green" />
        <StatCard title="Accepted" value={data?.stats?.acceptedApplications ?? '—'} icon="✅" color="green" />
        <StatCard title="Rejected" value={data?.stats?.rejectedApplications ?? '—'} icon="❌" color="red" />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Monthly Applications */}
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Monthly Applications</h2>
          {barData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="applications" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Applications by Status */}
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Applications by Status</h2>
          {pieData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false} fontSize={11}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent Applications */}
      <div className="card">
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">Recent Applications</h2>
          <Link to="/admin/applications" className="text-xs text-primary-600 hover:underline">View all →</Link>
        </div>
        {!data?.recentApplications?.length ? (
          <EmptyState title="No applications yet" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  {['Student', 'Opportunity', 'Company', 'Applied', 'Status'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.recentApplications.map((app) => (
                  <tr key={app._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{app.student?.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{app.opportunity?.title}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{app.opportunity?.company}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{formatDate(app.appliedAt)}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${getStatusColor(app.status)}`}>{getStatusLabel(app.status)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
