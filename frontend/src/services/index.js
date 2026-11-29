import api from './api'

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  changePassword: (data) => api.put('/auth/change-password', data),
}

export const opportunityService = {
  getAll: (params) => api.get('/opportunities', { params }),
  getOne: (id) => api.get(`/opportunities/${id}`),
  create: (data) => api.post('/opportunities', data),
  update: (id, data) => api.put(`/opportunities/${id}`, data),
  delete: (id) => api.delete(`/opportunities/${id}`),
}

export const applicationService = {
  apply: (data) => api.post('/applications', data),
  getMyApplications: (params) => api.get('/applications/my', { params }),
  getAll: (params) => api.get('/applications', { params }),
  getByOpportunity: (opportunityId, params) => api.get(`/applications/opportunity/${opportunityId}`, { params }),
  getOne: (id) => api.get(`/applications/${id}`),
  updateStatus: (id, data) => api.put(`/applications/${id}/status`, data),
  withdraw: (id) => api.put(`/applications/${id}/withdraw`),
}

export const userService = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  getAllStudents: (params) => api.get('/users/students', { params }),
  getStudent: (id) => api.get(`/users/students/${id}`),
  toggleStatus: (id) => api.put(`/users/students/${id}/toggle-status`),
}

export const dashboardService = {
  getAdminStats: () => api.get('/dashboard/admin'),
  getStudentDashboard: () => api.get('/dashboard/student'),
}

export const healthService = {
  check: () => api.get('/health'),
}
