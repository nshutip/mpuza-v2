import axios from 'axios';

const axiosInstance = axios.create({
  // baseURL: import.meta.env.VITE_API_BASE_URL,
  baseURL: process.env.REACT_APP_SERVER_URL || 'http://localhost:3000/api',
});

// console.log(process.env);

axiosInstance.interceptors.request.use((config) => {
  const auth = localStorage.getItem('auth');
  const token = auth ? JSON.parse(auth).token : null;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default axiosInstance;
