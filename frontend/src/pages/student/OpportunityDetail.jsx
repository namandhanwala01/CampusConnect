import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { opportunityService, applicationService } from '../../services'
import { formatDate, getTypeColor, daysUntil, getLocationTypeIcon, extractError } from '../../utils/helpers'
import { LoadingPage, Modal } from '../../components/ui'
import { HiLocationMarker, HiUsers, HiCalendar, HiArrowLeft } from 'react-icons/hi'
import toast from 'react-hot-toast'

export default function OpportunityDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [opportunity, setOpportunity] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ coverLetter: '', additionalInfo: '' })
  const [hasApplied, setHasApplied] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        // Load opportunity and check existing application in parallel
        const [oppRes, myAppsRes] = await Promise.all([
          opportunityService.getOne(id),
          applicationService.getMyApplications({ limit: 100 }),
        ])
        setOpportunity(oppRes.data.data)
        // Check if user already applied to this opportunity
        const alreadyApplied = myAppsRes.data.data.some(
          (app) => app.opportunity?._id === id || app.opportunity === id
        )
        setHasApplied(alreadyApplied)
      } catch (err) {
        toast.error(extractError(err))
        navigate('/dashboard/opportunities')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const handleApply = async (e) => {
    e.preventDefault()
    setApplying(true)
    try {
      await applicationService.apply({ opportunityId: id, ...form })
      toast.success('Application submitted successfully! 🎉')
      setShowModal(false)
      setHasApplied(true)
    } catch (err) {
      const msg = extractError(err)
      if (err?.response?.status === 409) {
        toast.error('You have already applied for this opportunity.')
        setHasApplied(true)
      } else {
        toast.error(msg)
      }
    } finally {
      setApplying(false)
    }
  }

  if (loading) return <LoadingPage />
  if (!opportunity) return null

  const days = daysUntil(opportunity.deadline)
  const expired = days <= 0

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <HiArrowLeft /> Back to opportunities
      </button>

      <div className="card p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4 mb-6">
          <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center text-4xl flex-shrink-0">
            {opportunity.type === 'internship' ? '🎓' : '💼'}
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-start gap-2 mb-2">
              <h1 className="text-2xl font-bold text-gray-900">{opportunity.title}</h1>
              <span className={`badge ${getTypeColor(opportunity.type)} capitalize`}>{opportunity.type}</span>
            </div>
            <p className="text-lg text-gray-600 font-medium">{opportunity.company}</p>
            <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-500">
              <span className="flex items-center gap-1"><HiLocationMarker /> {opportunity.location}</span>
              <span className="flex items-center gap-1">{getLocationTypeIcon(opportunity.locationType)} {opportunity.locationType}</span>
              <span className="flex items-center gap-1"><HiCalendar /> Deadline: {formatDate(opportunity.deadline)}</span>
              <span className="flex items-center gap-1"><HiUsers /> {opportunity.openings} opening{opportunity.openings !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>

        {/* Compensation */}
        {(opportunity.stipend || opportunity.salary || opportunity.duration) && (
          <div className="flex flex-wrap gap-4 p-4 bg-green-50 rounded-xl mb-6">
            {opportunity.stipend && <div><p className="text-xs text-gray-500">Stipend</p><p className="font-semibold text-green-700">{opportunity.stipend}</p></div>}
            {opportunity.salary && <div><p className="text-xs text-gray-500">Salary</p><p className="font-semibold text-green-700">{opportunity.salary}</p></div>}
            {opportunity.duration && <div><p className="text-xs text-gray-500">Duration</p><p className="font-semibold text-gray-900">{opportunity.duration}</p></div>}
          </div>
        )}

        {/* Skills */}
        {opportunity.skills?.length > 0 && (
          <div className="mb-6">
            <p className="text-sm font-semibold text-gray-700 mb-2">Required Skills</p>
            <div className="flex flex-wrap gap-2">
              {opportunity.skills.map((s) => (
                <span key={s} className="px-3 py-1 bg-primary-50 text-primary-700 text-sm rounded-full">{s}</span>
              ))}
            </div>
          </div>
        )}

        {/* Apply Button */}
        <div className="flex items-center gap-4">
          {expired ? (
            <span className="badge bg-red-100 text-red-700 px-4 py-2 text-sm">Deadline Passed</span>
          ) : hasApplied ? (
            <span className="badge bg-green-100 text-green-700 px-4 py-2 text-sm">✅ Applied</span>
          ) : (
            <button onClick={() => setShowModal(true)} className="btn-primary px-8 py-2.5 text-base">
              Apply Now
            </button>
          )}
          {!expired && (
            <span className={`text-sm font-medium ${days <= 7 ? 'text-red-600' : 'text-gray-500'}`}>
              {days > 0 ? `${days} days left` : 'Last day!'}
            </span>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="space-y-6">
        {opportunity.description && (
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">About This Opportunity</h2>
            <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{opportunity.description}</p>
          </div>
        )}
        {opportunity.responsibilities && (
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Responsibilities</h2>
            <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{opportunity.responsibilities}</p>
          </div>
        )}
        {opportunity.requirements && (
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Requirements</h2>
            <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{opportunity.requirements}</p>
          </div>
        )}
        {opportunity.eligibility && (opportunity.eligibility.minCGPA || opportunity.eligibility.branches?.length) && (
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Eligibility</h2>
            {opportunity.eligibility.minCGPA && <p className="text-gray-600 mb-2">Minimum CGPA: <strong>{opportunity.eligibility.minCGPA}</strong></p>}
            {opportunity.eligibility.branches?.length > 0 && <p className="text-gray-600">Branches: {opportunity.eligibility.branches.join(', ')}</p>}
            {opportunity.eligibility.years?.length > 0 && <p className="text-gray-600">Years: {opportunity.eligibility.years.join(', ')}</p>}
          </div>
        )}
      </div>

      {/* Apply Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={`Apply for ${opportunity.title}`}>
        <form onSubmit={handleApply} className="space-y-4">
          <div>
            <label className="label">Cover Letter</label>
            <textarea
              className="input resize-none"
              rows={5}
              placeholder="Tell the company why you're a great fit for this role..."
              value={form.coverLetter}
              onChange={(e) => setForm({ ...form, coverLetter: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Additional Information (Optional)</label>
            <textarea
              className="input resize-none"
              rows={3}
              placeholder="Any other relevant information..."
              value={form.additionalInfo}
              onChange={(e) => setForm({ ...form, additionalInfo: e.target.value })}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={applying} className="btn-primary flex-1">
              {applying ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
