import axios from 'axios';

const getBaseUrl = () => {
    let url = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    // Ensure URL ends with /api to be consistent, but avoid /api/api
    if (!url.endsWith('/api')) {
        url = `${url}/api`;
    }
    // If it somehow ended up as /api/api due to env var, fix it
    if (url.endsWith('/api/api')) {
        url = url.replace('/api/api', '/api');
    }
    return url;
};

const API_URL = getBaseUrl();

// Create axios instance with default config
const api = axios.create({
    baseURL: API_URL,
    // Do NOT set default Content-Type to application/json here.
    // Axios will automatically set it to application/json for objects,
    // and multipart/form-data (with boundary) for FormData.
});

// Request interceptor to add token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
