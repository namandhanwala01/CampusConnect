import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { userService } from '../../services'
import { formatDate, getStatusColor, getStatusLabel, getTypeColor, extractError } from '../../utils/helpers'
import { LoadingPage, PageHeader } from '../../components/ui'
import { HiArrowLeft } from 'react-icons/hi'
import toast from 'react-hot-toast'

export default function StudentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [student, setStudent] = useState(null)
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await userService.getStudent(id)
        setStudent(res.data.data)
        setApplications(res.data.applications || [])
      } catch (err) {
        toast.error(extractError(err))
        navigate('/admin/students')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return <LoadingPage />
  if (!student) return null

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <HiArrowLeft /> Back to Students
      </button>

      {/* Profile Card */}
      <div className="card p-6 mb-6">
        <div className="flex items-start gap-5">
          <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-3xl font-bold flex-shrink-0">
            {student.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap mb-1">
              <h1 className="text-2xl font-bold text-gray-900">{student.name}</h1>
              <span className={`badge ${student.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {student.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            <p className="text-gray-500">{student.email}</p>
            {student.profile?.bio && <p className="text-gray-600 mt-2 text-sm">{student.profile.bio}</p>}
            <p className="text-xs text-gray-400 mt-2">Member since {formatDate(student.createdAt)}</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Academic Info */}
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Academic Details</h2>
          <div className="space-y-2 text-sm">
            {[
              ['College', student.profile?.college],
              ['Degree', student.profile?.degree],
              ['Branch', student.profile?.branch],
              ['Year', student.profile?.year ? `Year ${student.profile.year}` : null],
              ['CGPA', student.profile?.cgpa],
            ].map(([label, value]) => value && (
              <div key={label} className="flex justify-between">
                <span className="text-gray-500">{label}</span>
                <span className="text-gray-900 font-medium">{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Contact & Links */}
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Contact & Links</h2>
          <div className="space-y-2 text-sm">
            {[
              ['Phone', student.profile?.phone],
              ['LinkedIn', student.profile?.linkedin],
              ['GitHub', student.profile?.github],
              ['Portfolio', student.profile?.portfolio],
            ].map(([label, value]) => value && (
              <div key={label} className="flex justify-between">
                <span className="text-gray-500">{label}</span>
                <span className="text-gray-900 truncate max-w-[60%]">{value}</span>
              </div>
            ))}
          </div>

          {student.profile?.skills?.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold text-gray-500 mb-2 uppercase">Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {student.profile.skills.map((s) => (
                  <span key={s} className="px-2 py-0.5 bg-primary-50 text-primary-700 text-xs rounded-full">{s}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Applications */}
      <div className="card">
        <div className="p-5 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">Applications ({applications.length})</h2>
        </div>
        {applications.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">No applications yet.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {applications.map((app) => (
              <div key={app._id} className="p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{app.opportunity?.title}</p>
                  <div className="flex gap-3 mt-1">
                    <span className="text-xs text-gray-500">{app.opportunity?.company}</span>
                    {app.opportunity?.type && <span className={`badge ${getTypeColor(app.opportunity.type)} capitalize`}>{app.opportunity.type}</span>}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Applied: {formatDate(app.appliedAt)}</p>
                </div>
                <span className={`badge ${getStatusColor(app.status)}`}>{getStatusLabel(app.status)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
