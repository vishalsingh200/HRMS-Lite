import axios from 'axios';

// API base URL - change this to your deployed backend URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// Employee APIs
export const employeeAPI = {
  // Get all employees
  getAll: async () => {
    const response = await api.get('/api/employees');
    return response.data;
  },

  // Get employee by ID
  getById: async (employeeId) => {
    const response = await api.get(`/api/employees/${employeeId}`);
    return response.data;
  },

  // Create new employee
  create: async (employeeData) => {
    const response = await api.post('/api/employees', employeeData);
    return response.data;
  },

  // Delete employee
  delete: async (employeeId) => {
    const response = await api.delete(`/api/employees/${employeeId}`);
    return response.data;
  },
};

// Attendance APIs
export const attendanceAPI = {
  // Get all attendance records with optional filters
  getAll: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.employee_id) params.append('employee_id', filters.employee_id);
    if (filters.date_from) params.append('date_from', filters.date_from);
    if (filters.date_to) params.append('date_to', filters.date_to);
    
    const response = await api.get(`/api/attendance?${params.toString()}`);
    return response.data;
  },

  // Get attendance for specific employee
  getByEmployee: async (employeeId) => {
    const response = await api.get(`/api/attendance/employee/${employeeId}`);
    return response.data;
  },

  // Mark attendance
  mark: async (attendanceData) => {
    const response = await api.post('/api/attendance', attendanceData);
    return response.data;
  },

  // Get attendance statistics for employee
  getStats: async (employeeId) => {
    const response = await api.get(`/api/attendance/stats/${employeeId}`);
    return response.data;
  },
};

// Dashboard APIs
export const dashboardAPI = {
  // Get dashboard summary
  getSummary: async () => {
    const response = await api.get('/api/dashboard/summary');
    return response.data;
  },
};

// Health check
export const healthCheck = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    throw new Error('Backend is not reachable');
  }
};

export default api;
