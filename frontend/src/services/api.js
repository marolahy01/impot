import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api', // Backend base URL
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add interceptor to include JWT token in requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

export const login = async (email, password, recaptchaToken) => {
  return api.post('/auth/login', { email, password, recaptchaToken });
};

export const submitDeclaration = async (declarationData) => {
  return api.post('/auth/submit-declaration', declarationData);
};

export default api;