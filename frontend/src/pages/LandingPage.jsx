import { Link, useNavigate } from 'react-router-dom'
import { HiAcademicCap, HiArrowRight, HiBriefcase, HiUsers, HiCheckCircle } from 'react-icons/hi'

const features = [
  { icon: '🎓', title: 'For Students', desc: 'Browse internships and jobs, apply with one click, and track your applications in real time.' },
  { icon: '💼', title: 'Top Opportunities', desc: 'Curated internships and jobs from leading companies across industries.' },
  { icon: '📊', title: 'Track Progress', desc: 'Stay updated on your application status with a beautiful dashboard.' },
  { icon: '🔍', title: 'Smart Search', desc: 'Filter by type, location, skills, and more to find the perfect opportunity.' },
]

const stats = [
  { label: 'Students Placed', value: '5,000+' },
  { label: 'Companies', value: '500+' },
  { label: 'Opportunities', value: '2,000+' },
  { label: 'Success Rate', value: '87%' },
]

export default function LandingPage() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <HiAcademicCap className="text-white text-lg" />
              </div>
              <span className="text-xl font-bold text-gray-900">CampusConnect</span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login" className="btn-secondary">Log In</Link>
              <Link to="/register" className="btn-primary">Get Started</Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-50 via-white to-blue-50 py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary-100 text-primary-700 text-sm font-medium px-4 py-2 rounded-full mb-6">
            <HiCheckCircle /> Now live — connecting students with top opportunities
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
            Your Career Starts
            <span className="text-primary-600 block">Right Here</span>
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            CampusConnect bridges the gap between talented students and their dream internships and jobs. 
            Find, apply, and track — all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => navigate('/register')} className="btn-primary text-base px-8 py-3">
              Start Your Journey <HiArrowRight className="text-lg" />
            </button>
            <button onClick={() => navigate('/login')} className="btn-secondary text-base px-8 py-3">
              Sign In
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-primary-600">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-4xl font-extrabold text-white">{s.value}</div>
                <div className="text-primary-200 text-sm mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything You Need</h2>
            <p className="text-gray-500 text-lg">A complete platform for students and campus administrators.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="card p-6 hover:shadow-md transition-shadow">
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gray-50 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-14">How It Works</h2>
          <div className="space-y-8">
            {[
              { step: '01', title: 'Create Your Profile', desc: 'Sign up and build your student profile with your skills, experience, and resume.' },
              { step: '02', title: 'Browse Opportunities', desc: 'Explore hundreds of internships and jobs filtered by your preferences.' },
              { step: '03', title: 'Apply & Track', desc: 'Submit your application and track its status in real time on your dashboard.' },
            ].map((item) => (
              <div key={item.step} className="flex gap-6 items-start">
                <div className="w-14 h-14 bg-primary-600 text-white rounded-xl flex items-center justify-center font-bold text-lg flex-shrink-0">
                  {item.step}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-1">{item.title}</h3>
                  <p className="text-gray-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-primary-600">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Land Your Dream Opportunity?</h2>
          <p className="text-primary-100 mb-8">Join thousands of students who've already found their perfect internship or job through CampusConnect.</p>
          <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-700 font-semibold px-8 py-3 rounded-lg hover:bg-primary-50 transition-colors">
            Get Started Free <HiArrowRight />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 bg-gray-900 text-center">
        <p className="text-gray-400 text-sm">© 2024 CampusConnect. Student Opportunity Management System.</p>
      </footer>
    </div>
  )
}
