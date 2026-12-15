import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Otomatis menyisipkan JWT Bearer Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ppa_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Tangani error 401 (Unauthorized / Session expired)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Hapus token jika kedaluwarsa atau tidak valid
      localStorage.removeItem('ppa_token');
      localStorage.removeItem('ppa_user');
      if (window.location.pathname !== '/hc-login') {
        window.location.href = '/hc-login';
      }
    }
    return Promise.reject(error);
  }
);

// Applicant API instance terpisah dari HC Admin
export const applicantApi = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

applicantApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ppa_applicant_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

applicantApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('ppa_applicant_token');
      localStorage.removeItem('ppa_applicant_user');
      if (window.location.pathname.startsWith('/peserta')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Public API instance tanpa interceptor auth dan redirect
export const publicApi = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;

