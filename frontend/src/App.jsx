import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

// Layouts
import StudentLayout from './layouts/StudentLayout'
import AdminLayout from './layouts/AdminLayout'

// Public Pages
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard'
import BrowseOpportunities from './pages/student/BrowseOpportunities'
import OpportunityDetail from './pages/student/OpportunityDetail'
import MyApplications from './pages/student/MyApplications'
import StudentProfile from './pages/student/StudentProfile'

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard'
import ManageOpportunities from './pages/admin/ManageOpportunities'
import CreateOpportunity from './pages/admin/CreateOpportunity'
import EditOpportunity from './pages/admin/EditOpportunity'
import ManageStudents from './pages/admin/ManageStudents'
import ManageApplications from './pages/admin/ManageApplications'
import StudentDetail from './pages/admin/StudentDetail'

// Protected Route wrapper
const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex h-screen items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" /></div>
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />
  return children
}

// Public Route (redirect if already logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />
  return children
}

function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

      {/* Student */}
      <Route path="/dashboard" element={<ProtectedRoute role="student"><StudentLayout /></ProtectedRoute>}>
        <Route index element={<StudentDashboard />} />
        <Route path="opportunities" element={<BrowseOpportunities />} />
        <Route path="opportunities/:id" element={<OpportunityDetail />} />
        <Route path="applications" element={<MyApplications />} />
        <Route path="profile" element={<StudentProfile />} />
      </Route>

      {/* Admin */}
      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="opportunities" element={<ManageOpportunities />} />
        <Route path="opportunities/create" element={<CreateOpportunity />} />
        <Route path="opportunities/:id/edit" element={<EditOpportunity />} />
        <Route path="students" element={<ManageStudents />} />
        <Route path="students/:id" element={<StudentDetail />} />
        <Route path="applications" element={<ManageApplications />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
