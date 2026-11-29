import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { authService } from '../../services'
import { extractError } from '../../utils/helpers'
import toast from 'react-hot-toast'
import { HiAcademicCap, HiEye, HiEyeOff } from 'react-icons/hi'

export default function RegisterPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    college: '', degree: '', branch: '', year: ''
  })
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirmPassword) {
      return toast.error('Passwords do not match.')
    }
    if (form.password.length < 6) {
      return toast.error('Password must be at least 6 characters.')
    }

    setLoading(true)
    try {
      const { confirmPassword, ...payload } = form
      const res = await authService.register(payload)
      login(res.data.token, res.data.user)
      toast.success('Registration successful! Welcome to CampusConnect!')
      navigate('/dashboard')
    } catch (err) {
      const msg = extractError(err)
      if (err?.response?.data?.dbStatus === 'disconnected') {
        toast.error('Database not connected. Please configure MongoDB first.')
      } else {
        toast.error(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
              <HiAcademicCap className="text-white text-2xl" />
            </div>
            <span className="text-2xl font-bold text-gray-900">CampusConnect</span>
          </Link>
          <p className="text-gray-500 mt-2 text-sm">Create your student account</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="label">Full Name *</label>
                <input name="name" value={form.name} onChange={handleChange} className="input" placeholder="Priya Sharma" required />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Email Address *</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} className="input" placeholder="priya@example.com" required />
              </div>
              <div>
                <label className="label">Password *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    className="input pr-10"
                    placeholder="Min 6 characters"
                    required
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPassword ? <HiEyeOff /> : <HiEye />}
                  </button>
                </div>
              </div>
              <div>
                <label className="label">Confirm Password *</label>
                <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} className="input" placeholder="Repeat password" required />
              </div>
            </div>

            <div className="pt-2 border-t border-gray-200">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Academic Details (Optional)</p>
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
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                    <option value="5">5th Year</option>
                  </select>
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  Creating account...
                </span>
              ) : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
