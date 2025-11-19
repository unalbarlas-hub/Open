import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL + '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  login: async (data: { email?: string; phone?: string; password: string }) => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },
  register: async (data: any) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

export const cityService = {
  getCities: async () => {
    const response = await api.get('/cities');
    return response.data;
  },
};

export const tripService = {
  searchTrips: async (data: { from_city: string; to_city: string; date: string; vehicle_type?: string }) => {
    const response = await api.post('/trips/search', data);
    return response.data;
  },
  getTripSeats: async (tripId: string) => {
    const response = await api.get(`/trips/${tripId}/seats`);
    return response.data;
  },
};

export const bookingService = {
  createBooking: async (data: any) => {
    const response = await api.post('/bookings', data);
    return response.data;
  },
  getMyBookings: async () => {
    const response = await api.get('/bookings/my');
    return response.data;
  },
  getBooking: async (bookingId: string) => {
    const response = await api.get(`/bookings/${bookingId}`);
    return response.data;
  },
};

export const aiService = {
  travelAssistant: async (message: string, userId?: string) => {
    const response = await api.post('/ai/travel-assistant', {
      message,
      user_id: userId,
    });
    return response.data;
  },
};

export default api;
