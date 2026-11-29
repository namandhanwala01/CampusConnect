import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { opportunityService } from '../../services'
import { extractError } from '../../utils/helpers'
import { LoadingPage, PageHeader } from '../../components/ui'
import toast from 'react-hot-toast'
import { HiArrowLeft } from 'react-icons/hi'

export default function EditOpportunity() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await opportunityService.getOne(id)
        const opp = res.data.data
        setForm({
          title: opp.title || '',
          company: opp.company || '',
          type: opp.type || 'internship',
          location: opp.location || '',
          locationType: opp.locationType || 'onsite',
          description: opp.description || '',
          requirements: opp.requirements || '',
          responsibilities: opp.responsibilities || '',
          stipend: opp.stipend || '',
          salary: opp.salary || '',
          duration: opp.duration || '',
          deadline: opp.deadline ? opp.deadline.split('T')[0] : '',
          openings: opp.openings || 1,
          status: opp.status || 'active',
          companyWebsite: opp.companyWebsite || '',
          skills: opp.skills?.join(', ') || '',
          eligibilityMinCGPA: opp.eligibility?.minCGPA || '',
          eligibilityBranches: opp.eligibility?.branches?.join(', ') || '',
          eligibilityYears: opp.eligibility?.years?.join(', ') || '',
        })
      } catch (err) {
        toast.error(extractError(err))
        navigate('/admin/opportunities')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        title: form.title,
        company: form.company,
        type: form.type,
        location: form.location,
        locationType: form.locationType,
        description: form.description,
        requirements: form.requirements,
        responsibilities: form.responsibilities,
        stipend: form.stipend,
        salary: form.salary,
        duration: form.duration,
        deadline: form.deadline,
        openings: parseInt(form.openings) || 1,
        status: form.status,
        companyWebsite: form.companyWebsite,
        skills: form.skills ? form.skills.split(',').map((s) => s.trim()).filter(Boolean) : [],
        eligibility: {
          minCGPA: form.eligibilityMinCGPA ? parseFloat(form.eligibilityMinCGPA) : undefined,
          branches: form.eligibilityBranches ? form.eligibilityBranches.split(',').map((s) => s.trim()).filter(Boolean) : [],
          years: form.eligibilityYears ? form.eligibilityYears.split(',').map((s) => parseInt(s.trim())).filter(Boolean) : [],
        },
      }
      await opportunityService.update(id, payload)
      toast.success('Opportunity updated successfully!')
      navigate('/admin/opportunities')
    } catch (err) {
      toast.error(extractError(err))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingPage />
  if (!form) return null

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <div className="mb-6">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-4">
          <HiArrowLeft /> Back
        </button>
        <PageHeader title="Edit Opportunity" subtitle="Update the opportunity details." />
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Basic Information</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Title *</label>
              <input name="title" value={form.title} onChange={handleChange} className="input" required />
            </div>
            <div>
              <label className="label">Company *</label>
              <input name="company" value={form.company} onChange={handleChange} className="input" required />
            </div>
            <div>
              <label className="label">Company Website</label>
              <input name="companyWebsite" value={form.companyWebsite} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Type *</label>
              <select name="type" value={form.type} onChange={handleChange} className="input">
                <option value="internship">Internship</option>
                <option value="job">Job</option>
                <option value="part-time">Part-time</option>
                <option value="freelance">Freelance</option>
                <option value="research">Research</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select name="status" value={form.status} onChange={handleChange} className="input">
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Location & Schedule</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Location *</label>
              <input name="location" value={form.location} onChange={handleChange} className="input" required />
            </div>
            <div>
              <label className="label">Work Mode</label>
              <select name="locationType" value={form.locationType} onChange={handleChange} className="input">
                <option value="onsite">On-site</option>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
            <div>
              <label className="label">Deadline *</label>
              <input type="date" name="deadline" value={form.deadline} onChange={handleChange} className="input" required />
            </div>
            <div>
              <label className="label">Duration</label>
              <input name="duration" value={form.duration} onChange={handleChange} className="input" placeholder="3 months" />
            </div>
            <div>
              <label className="label">Openings</label>
              <input type="number" name="openings" value={form.openings} onChange={handleChange} className="input" min="1" />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Compensation</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Stipend</label>
              <input name="stipend" value={form.stipend} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Salary</label>
              <input name="salary" value={form.salary} onChange={handleChange} className="input" />
            </div>
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="text-base font-semibold text-gray-900">Details</h2>
          <div>
            <label className="label">Description *</label>
            <textarea name="description" value={form.description} onChange={handleChange} className="input resize-none" rows={5} required />
          </div>
          <div>
            <label className="label">Responsibilities</label>
            <textarea name="responsibilities" value={form.responsibilities} onChange={handleChange} className="input resize-none" rows={4} />
          </div>
          <div>
            <label className="label">Requirements</label>
            <textarea name="requirements" value={form.requirements} onChange={handleChange} className="input resize-none" rows={4} />
          </div>
          <div>
            <label className="label">Skills (comma-separated)</label>
            <input name="skills" value={form.skills} onChange={handleChange} className="input" />
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Eligibility</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Min CGPA</label>
              <input type="number" step="0.1" min="0" max="10" name="eligibilityMinCGPA" value={form.eligibilityMinCGPA} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Branches</label>
              <input name="eligibilityBranches" value={form.eligibilityBranches} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Years</label>
              <input name="eligibilityYears" value={form.eligibilityYears} onChange={handleChange} className="input" />
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <button type="submit" disabled={saving} className="btn-primary px-8 py-2.5">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary px-8 py-2.5">Cancel</button>
        </div>
      </form>
    </div>
  )
}
