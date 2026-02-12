import axios from 'axios';

// API Response Types
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  details?: Record<string, string>;
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

// Create axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://estate-bk.onrender.com/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for authentication
api.interceptors.request.use((config) => {
  // Check for estate token first, then fall back to super admin token
  const token = localStorage.getItem('estate_token') || localStorage.getItem('super_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Don't redirect if it's a verify token request
    const isVerifyRequest = error.config.url?.includes('/auth/verify');
    
    if (error.response?.status === 401 && !isVerifyRequest) {
      // Only clear token and redirect for non-verify requests
      localStorage.removeItem('estate_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Create a separate axios instance for auth endpoints
export const authAxios = axios.create({
  baseURL: 'https://estate-bk.onrender.com/api/estate',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
authAxios.interceptors.request.use((config) => {
  // Check for estate token first, then fall back to super admin token
  const token = localStorage.getItem('estate_token') || localStorage.getItem('super_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add request interceptor for debugging
authAxios.interceptors.request.use(
  (config) => {
    console.log('Auth Request:', {
      url: config.url,
      method: config.method,
      headers: config.headers,
      data: config.data
    });
    return config;
  },
  (error) => {
    console.error('Auth Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for debugging
authAxios.interceptors.response.use(
  (response) => {
    console.log('Auth Response:', {
      status: response.status,
      data: response.data
    });
    return response;
  },
  (error) => {
    console.error('Auth Response Error:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    return Promise.reject(error);
  }
);

// Create axios instance for estate module endpoints
export const estateModuleAxios = axios.create({
  baseURL: 'https://estate-bk.onrender.com/api/v1/estate',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth header to estate module requests
estateModuleAxios.interceptors.request.use((config) => {
  // Check for estate token first, then fall back to super admin token
  const token = localStorage.getItem('estate_token') || localStorage.getItem('super_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add request/response interceptors for debugging
estateModuleAxios.interceptors.request.use(
  (config) => {
    console.log('Estate Module Request:', {
      url: config.url,
      method: config.method,
      headers: config.headers,
      data: config.data
    });
    return config;
  },
  (error) => {
    console.error('Estate Module Request Error:', error);
    return Promise.reject(error);
  }
);

estateModuleAxios.interceptors.response.use(
  (response) => {
    console.log('Estate Module Response:', {
      status: response.status,
      data: response.data
    });
    return response;
  },
  (error) => {
    console.error('Estate Module Response Error:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    return Promise.reject(error);
  }
);

// Estate Management Service
export const estateManagementService = {
  // Estate CRUD operations
  async getEstateDetails(): Promise<ApiResponse<any>> {
    const response = await estateModuleAxios.get('/details');
    return response.data;
  },

  async updateEstateDetails(data: {
    name?: string;
    address?: string;
    units?: number;
    settings?: Record<string, any>;
  }): Promise<ApiResponse<any>> {
    const response = await estateModuleAxios.put('/details', data);
    return response.data;
  },

  // Resident CRUD operations
  async getResidents(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    unit?: string;
  }): Promise<ApiResponse<PaginatedResponse<any>>> {
    const response = await estateModuleAxios.get('/residents', { params });
    return response.data;
  },

  async getResidentById(id: string): Promise<ApiResponse<any>> {
    const response = await estateModuleAxios.get(`/residents/${id}`);
    return response.data;
  },

  async createResident(data: {
    name: string;
    email: string;
    phone: string;
    unit: string;
    estateId: string;
    type?: 'owner' | 'tenant';
    moveInDate?: string;
    moveOutDate?: string;
  }): Promise<ApiResponse<any>> {
    const response = await estateModuleAxios.post('/residents', data);
    return response.data;
  },

  async updateResident(id: string, data: {
    name?: string;
    email?: string;
    phone?: string;
    unit?: string;
    type?: 'owner' | 'tenant';
    status?: 'active' | 'inactive';
    moveInDate?: string;
    moveOutDate?: string;
  }): Promise<ApiResponse<any>> {
    const response = await estateModuleAxios.put(`/residents/${id}`, data);
    return response.data;
  },

  async deleteResident(id: string): Promise<ApiResponse<{ message: string }>> {
    const response = await estateModuleAxios.delete(`/residents/${id}`);
    return response.data;
  },

  // Bulk operations
  async bulkCreateResidents(data: {
    residents: Array<{
      name: string;
      email: string;
      phone: string;
      unit: string;
      type?: 'owner' | 'tenant';
    }>;
  }): Promise<ApiResponse<any>> {
    const response = await estateModuleAxios.post('/residents/bulk', data);
    return response.data;
  },

  async bulkUpdateResidents(data: {
    residents: Array<{
      id: string;
      status?: 'active' | 'inactive';
      unit?: string;
    }>;
  }): Promise<ApiResponse<any>> {
    const response = await estateModuleAxios.put('/residents/bulk', data);
    return response.data;
  },

  // Unit management
  async getUnits(params?: {
    page?: number;
    limit?: number;
    status?: 'occupied' | 'vacant' | 'all';
  }): Promise<ApiResponse<PaginatedResponse<any>>> {
    const response = await estateModuleAxios.get('/units', { params });
    return response.data;
  },

  async updateUnit(unitNumber: string, data: {
    status?: 'occupied' | 'vacant';
    residentId?: string | null;
    notes?: string;
  }): Promise<ApiResponse<any>> {
    const response = await estateModuleAxios.put(`/units/${unitNumber}`, data);
    return response.data;
  },

  // Estate statistics
  async getEstateStats(): Promise<ApiResponse<any>> {
    const response = await estateModuleAxios.get('/stats');
    return response.data;
  },

  async getResidentStats(): Promise<ApiResponse<any>> {
    const response = await estateModuleAxios.get('/residents/stats');
    return response.data;
  }
};

// Guest API Service
export const guestService = {
  // Get all guests
  async getAllGuests(params?: {
    estateId?: string;
    residentId?: string;
    status?: string;
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<ApiResponse<PaginatedResponse<any>>> {
    const response = await api.get('estate/guests', { params });
    return response.data;
  },

  // Get guest by ID
  async getGuestById(id: string): Promise<ApiResponse<any>> {
    const response = await api.get(`estate/guests/${id}`);
    return response.data;
  },

  // Create guest invitation
  async createGuest(data: {
    name: string;
    email: string;
    phone: string;
    residentId: string;
    checkIn: string;
    checkOut: string;
    purpose: string;
  }): Promise<ApiResponse<any>> {
    const response = await api.post('estate/guests', data);
    return response.data;
  },

  // Update guest
  async updateGuest(id: string, data: {
    name?: string;
    email?: string;
    phone?: string;
    checkIn?: string;
    checkOut?: string;
    purpose?: string;
  }): Promise<ApiResponse<any>> {
    const response = await api.put(`/guests/${id}`, data);
    return response.data;
  },

  // Delete guest
  async deleteGuest(id: string): Promise<ApiResponse<{ message: string }>> {
    const response = await api.delete(`/guests/${id}`);
    return response.data;
  },

  // Check in guest
  async checkInGuest(id: string, accessCode: string): Promise<ApiResponse<any>> {
    const response = await api.post(`/guests/${id}/check-in`, { accessCode });
    return response.data;
  },

  // Check out guest
  async checkOutGuest(id: string, accessCode: string): Promise<ApiResponse<any>> {
    const response = await api.post(`/guests/${id}/check-out`, { accessCode });
    return response.data;
  },
};

// Dashboard API Service
export const dashboardService = {
  // Get dashboard stats
  async getDashboardStats(params?: {
    estateId?: string;
    period?: string;
  }): Promise<ApiResponse<any>> {
    const response = await estateModuleAxios.get('/dashboard/stats', { params });
    return response.data;
  },

  // Get estate dashboard stats
  async getEstateDashboardStats(estateId: string): Promise<ApiResponse<any>> {
    const response = await estateModuleAxios.get(`/dashboard/estate/${estateId}/stats`);
    return response.data;
  },
};

// Reports API Service
export const reportsService = {
  // Get all reports
  async getAllReports(params?: {
    type?: string;
    startDate?: string;
    endDate?: string;
    estateId?: string;
  }): Promise<ApiResponse<any>> {
    const response = await api.get('estate/reports', { params });
    return response.data;
  },

  // Generate report
  async generateReport(data: {
    type: string;
    startDate: string;
    endDate: string;
    format: string;
    estateId?: string;
  }): Promise<ApiResponse<any>> {
    const response = await api.post('estate/reports/generate', data);
    return response.data;
  },

  // Download report
  async downloadReport(id: string): Promise<ApiResponse<any>> {
    const response = await api.get(`estate/reports/${id}/download`);
    return response.data;
  },

  // Export data
  async exportData(data: {
    type: string;
    startDate: string;
    endDate: string;
    format: string;
    estateId?: string;
  }): Promise<ApiResponse<any>> {
    const response = await api.post('/reports/export', data);
    return response.data;
  },
};

// Access Control API Service
export const accessService = {
  // Verify access code
  async verifyAccessCode(data: {
    accessCode: string;
    action: string;
  }): Promise<ApiResponse<any>> {
    const response = await api.post('/access/verify', data);
    return response.data;
  },
};

// User Profile API Service
export const profileService = {
  // Get user profile
  async getUserProfile(): Promise<ApiResponse<any>> {
    const response = await api.get('/profile');
    return response.data;
  },

  // Update user profile
  async updateUserProfile(data: {
    name?: string;
    phone?: string;
    preferences?: Record<string, any>;
  }): Promise<ApiResponse<any>> {
    const response = await api.put('/profile', data);
    return response.data;
  },

  // Change password
  async changePassword(data: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Promise<ApiResponse<{ message: string }>> {
    const response = await api.post('/profile/change-password', data);
    return response.data;
  },
};

// Authentication API Service
export const authService = {
  async login(email: string, password: string): Promise<ApiResponse<{ token: string; admin: any; estate: any }>> {
    const response = await authAxios.post('/auth/login', {
      email,
      password
    });
    return {
      success: response.data.success,
      data: response.data.data,
      error: response.data.error
    };
  },

  async logout(): Promise<ApiResponse<{ message: string }>> {
    const response = await authAxios.post('/auth/logout');
    return response.data;
  },

  async verifyToken(): Promise<ApiResponse<{ admin: any; estate: any }>> {
    console.log('Making verify request...');
    try {
      const token = localStorage.getItem('estate_token');
      if (!token) {
        console.log('No token found in verifyToken');
        return {
          success: false,
          error: 'No token found'
        };
      }

      // Log token for debugging (only first few characters)
      console.log('Using token:', token.substring(0, 20) + '...');

      const response = await authAxios.get('/auth/verify');
      console.log('Verify request successful:', response.data);
      
      if (!response.data.success || !response.data.data) {
        console.log('Invalid verify response:', response.data);
        return {
          success: false,
          error: response.data.error || 'Invalid token response'
        };
      }

      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      console.error('Verify request failed:', error);
      if (axios.isAxiosError(error) && error.response) {
        return {
          success: false,
          error: error.response.data?.message || error.message
        };
      }
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
};

export default api;
