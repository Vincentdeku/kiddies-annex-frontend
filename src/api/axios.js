import axios from 'axios';
import { Analytics } from "@vercel/analytics/next"

const api = axios.create({
  baseURL: 'https://kiddies-annex-api.onrender.com',
});

// Attach token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ka_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle token expiry
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ka_user');
      localStorage.removeItem('ka_token');
      window.location.href = '/login';
    }
    return Pr