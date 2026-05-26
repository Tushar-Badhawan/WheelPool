import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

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

export const register = (userData) => api.post('/auth/register', userData);
export const login = (credentials) => api.post('/auth/login', credentials);
export const getCurrentUser = () => api.get('/auth/me');

export const createRide = (rideData) => api.post('/rides', rideData);
export const getActiveRides = () => api.get('/rides/active');
export const getRideById = (rideId) => api.get(`/rides/${rideId}`);
export const requestRide = (rideId) => api.post(`/rides/${rideId}/request`);
export const acceptRequest = (rideId, userId) => api.put(`/rides/${rideId}/requests/${userId}/accept`);
export const rejectRequest = (rideId, userId) => api.put(`/rides/${rideId}/requests/${userId}/reject`);
export const cancelRequest = (rideId) => api.delete(`/rides/${rideId}/request`);
export const getMyRides = async () => {
  const response = await api.get('/rides/my/rides');
  console.log('getMyRides response:', response.data);
  return response;
};

export const updateProfile = (profileData) => api.put('/profile', profileData);

export default api;