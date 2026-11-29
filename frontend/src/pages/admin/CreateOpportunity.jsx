import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { opportunityService } from '../../services'
import { extractError } from '../../utils/helpers'
import { PageHeader } from '../../components/ui'
import toast from 'react-hot-toast'
import { HiArrowLeft } from 'react-icons/hi'

const INITIAL_FORM = {
  title: '', company: '', type: 'internship', location: '', locationType: 'onsite',
  description: '', requirements: '', responsibilities: '',
  stipend: '', salary: '', duration: '',
  deadline: '', openings: 1, status: 'active',
  skills: '', companyWebsite: '',
  eligibilityMinCGPA: '', eligibilityBranches: '', eligibilityYears: '',
}

export default function CreateOpportunity() {
  const navigate = useNavigate()
  const [form, setForm] = useState(INITIAL_FORM)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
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
      await opportunityService.create(payload)
      toast.success('Opportunity created successfully!')
      navigate('/admin/opportunities')
    } catch (err) {
      toast.error(extractError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <div className="mb-6">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-4">
          <HiArrowLeft /> Back
        </button>
        <PageHeader title="Post New Opportunity" subtitle="Fill in the details to create a new opportunity." />
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Basic Information</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Job / Internship Title *</label>
              <input name="title" value={form.title} onChange={handleChange} className="input" placeholder="Software Development Intern" required />
            </div>
            <div>
              <label className="label">Company Name *</label>
              <input name="company" value={form.company} onChange={handleChange} className="input" placeholder="Google" required />
            </div>
            <div>
              <label className="label">Company Website</label>
              <input name="companyWebsite" value={form.companyWebsite} onChange={handleChange} className="input" placeholder="https://google.com" />
            </div>
            <div>
              <label className="label">Opportunity Type *</label>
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

        {/* Location */}
        <div className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Location & Schedule</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Location *</label>
              <input name="location" value={form.location} onChange={handleChange} className="input" placeholder="Bangalore, India" required />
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
              <label className="label">Application Deadline *</label>
              <input type="date" name="deadline" value={form.deadline} onChange={handleChange} className="input" required min={new Date().toISOString().split('T')[0]} />
            </div>
            <div>
              <label className="label">Duration (for internships)</label>
              <input name="duration" value={form.duration} onChange={handleChange} className="input" placeholder="3 months" />
            </div>
            <div>
              <label className="label">Number of Openings</label>
              <input type="number" name="openings" value={form.openings} onChange={handleChange} className="input" min="1" />
            </div>
          </div>
        </div>

        {/* Compensation */}
        <div className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Compensation</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Stipend (for internships)</label>
              <input name="stipend" value={form.stipend} onChange={handleChange} className="input" placeholder="₹50,000/month" />
            </div>
            <div>
              <label className="label">Salary (for full-time roles)</label>
              <input name="salary" value={form.salary} onChange={handleChange} className="input" placeholder="₹10-15 LPA" />
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Details</h2>
          <div className="space-y-4">
            <div>
              <label className="label">Description *</label>
              <textarea name="description" value={form.description} onChange={handleChange} className="input resize-none" rows={5} placeholder="Describe the opportunity, company culture, and what the student will learn..." required />
            </div>
            <div>
              <label className="label">Responsibilities</label>
              <textarea name="responsibilities" value={form.responsibilities} onChange={handleChange} className="input resize-none" rows={4} placeholder="What will the student be responsible for?" />
            </div>
            <div>
              <label className="label">Requirements</label>
              <textarea name="requirements" value={form.requirements} onChange={handleChange} className="input resize-none" rows={4} placeholder="What skills, GPA, and qualifications are required?" />
            </div>
            <div>
              <label className="label">Required Skills (comma-separated)</label>
              <input name="skills" value={form.skills} onChange={handleChange} className="input" placeholder="React, Node.js, Python, MongoDB" />
            </div>
          </div>
        </div>

        {/* Eligibility */}
        <div className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Eligibility Criteria</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Minimum CGPA</label>
              <input type="number" step="0.1" min="0" max="10" name="eligibilityMinCGPA" value={form.eligibilityMinCGPA} onChange={handleChange} className="input" placeholder="7.5" />
            </div>
            <div>
              <label className="label">Eligible Branches</label>
              <input name="eligibilityBranches" value={form.eligibilityBranches} onChange={handleChange} className="input" placeholder="CSE, IT, ECE" />
            </div>
            <div>
              <label className="label">Eligible Years</label>
              <input name="eligibilityYears" value={form.eligibilityYears} onChange={handleChange} className="input" placeholder="2, 3, 4" />
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <button type="submit" disabled={loading} className="btn-primary px-8 py-2.5">
            {loading ? 'Creating...' : 'Create Opportunity'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary px-8 py-2.5">Cancel</button>
        </div>
      </form>
    </div>
  )
}
