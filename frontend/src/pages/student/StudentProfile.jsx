import { useState, useEffect } from 'react'
import { userService, authService } from '../../services'
import { useAuth } from '../../context/AuthContext'
import { extractError } from '../../utils/helpers'
import { LoadingPage } from '../../components/ui'
import toast from 'react-hot-toast'
import { HiUser, HiAcademicCap, HiLockClosed } from 'react-icons/hi'

export default function StudentProfile() {
  const { user, updateUser } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('personal')
  const [form, setForm] = useState({})
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [changingPw, setChangingPw] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await userService.getProfile()
        const u = res.data.data
        setProfile(u)
        setForm({
          name: u.name || '',
          bio: u.profile?.bio || '',
          phone: u.profile?.phone || '',
          college: u.profile?.college || '',
          degree: u.profile?.degree || '',
          branch: u.profile?.branch || '',
          year: u.profile?.year || '',
          cgpa: u.profile?.cgpa || '',
          linkedin: u.profile?.linkedin || '',
          github: u.profile?.github || '',
          portfolio: u.profile?.portfolio || '',
          skills: u.profile?.skills?.join(', ') || '',
        })
      } catch (err) {
        toast.error(extractError(err))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        name: form.name,
        profile: {
          bio: form.bio,
          phone: form.phone,
          college: form.college,
          degree: form.degree,
          branch: form.branch,
          year: form.year ? parseInt(form.year) : undefined,
          cgpa: form.cgpa ? parseFloat(form.cgpa) : undefined,
          linkedin: form.linkedin,
          github: form.github,
          portfolio: form.portfolio,
          skills: form.skills ? form.skills.split(',').map((s) => s.trim()).filter(Boolean) : [],
        },
      }
      const res = await userService.updateProfile(payload)
      updateUser(res.data.data)
      toast.success('Profile updated successfully!')
    } catch (err) {
      toast.error(extractError(err))
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return toast.error('New passwords do not match.')
    }
    setChangingPw(true)
    try {
      await authService.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword })
      toast.success('Password changed successfully!')
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(extractError(err))
    } finally {
      setChangingPw(false)
    }
  }

  if (loading) return <LoadingPage />

  const tabs = [
    { id: 'personal', label: 'Personal Info', icon: HiUser },
    { id: 'academic', label: 'Academic Details', icon: HiAcademicCap },
    { id: 'security', label: 'Security', icon: HiLockClosed },
  ]

  return (
    <div className="p-6 lg:p-8 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-500 mt-1">Manage your personal and academic information.</p>
      </div>

      {/* Avatar */}
      <div className="card p-6 mb-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-3xl font-bold">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">{user?.name}</h2>
          <p className="text-gray-500 text-sm">{user?.email}</p>
          <span className="badge bg-primary-100 text-primary-700 mt-1">Student</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-gray-200">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === id ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon /> {label}
          </button>
        ))}
      </div>

      {activeTab === 'security' ? (
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Change Password</h3>
          <form onSubmit={handlePasswordChange} className="space-y-4 max-w-sm">
            <div>
              <label className="label">Current Password</label>
              <input type="password" className="input" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} required />
            </div>
            <div>
              <label className="label">New Password</label>
              <input type="password" className="input" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} required minLength={6} />
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input type="password" className="input" value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} required />
            </div>
            <button type="submit" disabled={changingPw} className="btn-primary">{changingPw ? 'Changing...' : 'Change Password'}</button>
          </form>
        </div>
      ) : (
        <form onSubmit={handleSave} className="card p-6 space-y-5">
          {activeTab === 'personal' ? (
            <>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="label">Full Name</label>
                  <input name="name" value={form.name} onChange={handleChange} className="input" required />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Bio</label>
                  <textarea name="bio" value={form.bio} onChange={handleChange} className="input resize-none" rows={3} placeholder="Tell us about yourself..." />
                </div>
                <div>
                  <label className="label">Phone Number</label>
                  <input name="phone" value={form.phone} onChange={handleChange} className="input" placeholder="+91 9876543210" />
                </div>
                <div>
                  <label className="label">LinkedIn Profile</label>
                  <input name="linkedin" value={form.linkedin} onChange={handleChange} className="input" placeholder="linkedin.com/in/username" />
                </div>
                <div>
                  <label className="label">GitHub Profile</label>
                  <input name="github" value={form.github} onChange={handleChange} className="input" placeholder="github.com/username" />
                </div>
                <div>
                  <label className="label">Portfolio / Website</label>
                  <input name="portfolio" value={form.portfolio} onChange={handleChange} className="input" placeholder="yoursite.com" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Skills (comma-separated)</label>
                  <input name="skills" value={form.skills} onChange={handleChange} className="input" placeholder="React, Node.js, Python, MongoDB" />
                </div>
              </div>
            </>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">College / University</label>
                <input name="college" value={form.college} onChange={handleChange} className="input" placeholder="IIT Delhi" />
              </div>
              <div>
                <label className="label">Degree</label>
                <input name="degree" value={form.degree} onChange={handleChange} className="input" placeholder="B.Tech" />
              </div>
              <div>
                <label className="label">Branch / Major</label>
                <input name="branch" value={form.branch} onChange={handleChange} className="input" placeholder="Computer Science" />
              </div>
              <div>
                <label className="label">Current Year</label>
                <select name="year" value={form.year} onChange={handleChange} className="input">
                  <option value="">Select year</option>
                  {[1,2,3,4,5].map((y) => <option key={y} value={y}>{y}{['st','nd','rd','th','th'][y-1]} Year</option>)}
                </select>
              </div>
              <div>
                <label className="label">CGPA</label>
                <input type="number" step="0.1" min="0" max="10" name="cgpa" value={form.cgpa} onChange={handleChange} className="input" placeholder="8.5" />
              </div>
            </div>
          )}

          <div className="pt-2">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
