import { 
  estateManagementService, 
  dashboardService as apiDashboardService,
  guestService as apiGuestService,
  reportsService as apiReportsService
} from './api';

// Estate Service
export const estateService = {
  getAll: async () => estateManagementService.getEstateDetails(),
  update: async (data: { name?: string; address?: string; units?: number }) => 
    estateManagementService.updateEstateDetails(data)
};

// Resident Service
export const residentService = {
  getAll: async (params?: { status?: 'active' | 'inactive' }) => 
    estateManagementService.getResidents(params),
  getById: async (id: string) => estateManagementService.getResidentById(id),
  create: async (data: { name: string; email: string; phone: string; unit: string; estateId: string }) => 
    estateManagementService.createResident(data),
  update: async (id: string, data: { name?: string; phone?: string; unit?: string; status?: 'active' | 'inactive' }) => 
    estateManagementService.updateResident(id, data),
  delete: async (id: string) => estateManagementService.deleteResident(id)
};

// Guest Service
export const guestService = {
  getAll: async (params?: { residentId?: string; estateId?: string }) => 
    apiGuestService.getAllGuests(params),
  getById: async (id: string) => apiGuestService.getGuestById(id),
  create: async (data: { name: string; email: string; phone: string; residentId: string; checkIn: string; checkOut: string; purpose: string }) => 
    apiGuestService.createGuest(data),
  update: async (id: string, data: { name?: string; email?: string; phone?: string; checkIn?: string; checkOut?: string; purpose?: string }) => 
    apiGuestService.updateGuest(id, data),
  delete: async (id: string) => apiGuestService.deleteGuest(id),
  checkIn: async (id: string, accessCode: string) => apiGuestService.checkInGuest(id, accessCode),
  checkOut: async (id: string, accessCode: string) => apiGuestService.checkOutGuest(id, accessCode)
};

// Reports Service
export const reportsService = {
  getAll: async () => apiReportsService.getAllReports(),
  generate: async (data: { type: string; startDate: string; endDate: string; format: string }) => 
    apiReportsService.generateReport(data),
  download: async (id: string) => apiReportsService.downloadReport(id)
};

// Dashboard Service
export const dashboardService = {
  getStats: async (params?: { estateId?: string; period?: string }) => 
    apiDashboardService.getDashboardStats(params),
  getEstateStats: async (estateId: string) => 
    apiDashboardService.getEstateDashboardStats(estateId)
}; 