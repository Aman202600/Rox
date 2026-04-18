import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global response error normalisation
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.message || err.message || 'Something went wrong.';
    return Promise.reject(new Error(message));
  }
);

// ── Auth ────────────────────────────────────────────────────────
export const authAPI = {
  register: (data)           => api.post('/auth/register', data),
  login:    (data)           => api.post('/auth/login', data),
  logout:   ()               => api.post('/auth/logout'),
  changePassword: (data)     => api.put('/auth/change-password', data),
};

// ── Admin ────────────────────────────────────────────────────────
export const adminAPI = {
  getDashboard: ()           => api.get('/admin/dashboard'),
  getUsers:     (params)     => api.get('/admin/users', { params }),
  getUserById:  (id)         => api.get(`/admin/users/${id}`),
  createUser:   (data)       => api.post('/admin/users', data),
  getStores:    (params)     => api.get('/admin/stores', { params }),
  createStore:  (data)       => api.post('/admin/stores', data),
};

// ── User ─────────────────────────────────────────────────────────
export const userAPI = {
  getStores:     (params)    => api.get('/stores', { params }),
  submitRating:  (data)      => api.post('/ratings', data),
  updateRating:  (id, data)  => api.put(`/ratings/${id}`, data),
};

// ── Owner ─────────────────────────────────────────────────────────
export const ownerAPI = {
  getDashboard: ()           => api.get('/owner/dashboard'),
};

export default api;
