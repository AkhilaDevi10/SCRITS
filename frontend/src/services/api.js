const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8080';

export function getImageUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_BASE}${path}`;
}

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('scitrs_token');
  const headers = { ...(options.headers || {}) };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const msg = (data && data.message) || (typeof data === 'string' ? data : 'Request failed');
    throw new Error(msg);
  }
  return data;
}

export const api = {
  // Auth
  login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  getProfile: () => request('/api/auth/me'),
  updateProfile: (payload) => request('/api/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),

  // Public & Citizen Complaints
  getPublicStats: () => request('/api/complaints/public-stats'),
  trackComplaint: (code) => request(`/api/complaints/track/${encodeURIComponent(code)}`),
  createComplaint: (formData) => request('/api/complaints', { method: 'POST', body: formData }),
  getMyComplaints: () => request('/api/complaints/my'),

  // Admin
  getAllComplaints: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/admin/complaints${qs ? `?${qs}` : ''}`);
  },
  getAdminStats: () => request('/api/admin/stats'),
  verifyComplaint: (id, note) => request(`/api/admin/complaints/${id}/verify`, { method: 'PUT', body: JSON.stringify({ note }) }),
  assignWorker: (id, payload) => request(`/api/admin/complaints/${id}/assign`, { method: 'PUT', body: JSON.stringify(payload) }),
  updateComplaintStatus: (id, payload) => request(`/api/admin/complaints/${id}/status`, { method: 'PUT', body: JSON.stringify(payload) }),
  getWorkers: () => request('/api/admin/workers'),
  createWorker: (payload) => request('/api/admin/workers', { method: 'POST', body: JSON.stringify(payload) }),
  sendCustomNotification: (payload) => request('/api/admin/notify', { method: 'POST', body: JSON.stringify(payload) }),

  // Worker
  getWorkerTasks: () => request('/api/worker/tasks'),
  startTask: (id, note) => request(`/api/worker/tasks/${id}/start`, { method: 'PUT', body: JSON.stringify({ note }) }),
  updateTaskProgress: (id, note) => request(`/api/worker/tasks/${id}/progress`, { method: 'PUT', body: JSON.stringify({ note }) }),
  completeTask: (id, formData) => request(`/api/worker/tasks/${id}/complete`, { method: 'PUT', body: formData }),

  // Notifications & Contact
  getNotifications: () => request('/api/notifications'),
  getUnreadCount: () => request('/api/notifications/unread-count'),
  markNotificationRead: (id) => request(`/api/notifications/${id}/read`, { method: 'PUT' }),
  markAllNotificationsRead: () => request('/api/notifications/read-all', { method: 'PUT' }),
  submitContact: (payload) => request('/api/contact', { method: 'POST', body: JSON.stringify(payload) }),
};
