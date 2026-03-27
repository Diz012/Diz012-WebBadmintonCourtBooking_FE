import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
    baseURL: '/api',
});

// Request interceptor to add JWT token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for global error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        let message = 'Có lỗi xảy ra!';

        if (error.response?.data) {
            const data = error.response.data;
            if (typeof data === 'string') {
                message = data;
            } else if (data.errors) {
                // Handle ASP.NET Validation Errors
                message = Object.values(data.errors).flat().join(' | ');
            } else if (data.message) {
                message = data.message;
            }
        } else if (error.message) {
            message = error.message;
        }

        toast.error(message);

        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
