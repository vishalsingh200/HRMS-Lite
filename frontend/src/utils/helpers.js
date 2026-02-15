import { format, parseISO } from 'date-fns';

/**
 * Format date to readable string
 */
export const formatDate = (dateString) => {
  try {
    const date = typeof dateString === 'string' ? parseISO(dateString) : dateString;
    return format(date, 'MMM dd, yyyy');
  } catch (error) {
    return dateString;
  }
};

/**
 * Format date for input field (YYYY-MM-DD)
 */
export const formatDateForInput = (date = new Date()) => {
  return format(date, 'yyyy-MM-dd');
};

/**
 * Get today's date in YYYY-MM-DD format
 */
export const getTodayDate = () => {
  return formatDateForInput(new Date());
};

/**
 * Calculate attendance percentage
 */
export const calculateAttendancePercentage = (presentDays, totalDays) => {
  if (totalDays === 0) return 0;
  return Math.round((presentDays / totalDays) * 100);
};

/**
 * Get status badge color
 */
export const getStatusColor = (status) => {
  const colors = {
    Present: 'bg-green-100 text-green-800',
    Absent: 'bg-red-100 text-red-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

/**
 * Validate email format
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate employee ID format
 */
export const isValidEmployeeId = (id) => {
  return id && id.trim().length > 0;
};

/**
 * Handle API errors
 */
export const getErrorMessage = (error) => {
  if (error.response?.data?.detail) {
    // FastAPI error format
    if (typeof error.response.data.detail === 'string') {
      return error.response.data.detail;
    }
    // Validation errors
    if (Array.isArray(error.response.data.detail)) {
      return error.response.data.detail
        .map(err => err.msg)
        .join(', ');
    }
  }
  return error.message || 'An unexpected error occurred';
};

/**
 * Debounce function
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Sort array of objects by key
 */
export const sortBy = (array, key, order = 'asc') => {
  return [...array].sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];
    
    if (order === 'asc') {
      return aVal > bVal ? 1 : -1;
    }
    return aVal < bVal ? 1 : -1;
  });
};

/**
 * Filter array by search term
 */
export const filterBySearch = (array, searchTerm, keys) => {
  if (!searchTerm) return array;
  
  const lowerSearch = searchTerm.toLowerCase();
  return array.filter(item =>
    keys.some(key =>
      String(item[key]).toLowerCase().includes(lowerSearch)
    )
  );
};

/**
 * Group attendance by date
 */
export const groupAttendanceByDate = (attendance) => {
  return attendance.reduce((acc, record) => {
    const date = record.date;
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(record);
    return acc;
  }, {});
};

/**
 * Get unique departments from employees
 */
export const getUniqueDepartments = (employees) => {
  const departments = employees.map(emp => emp.department);
  return [...new Set(departments)].sort();
};
