export interface Estate {
  _id: string;
  name: string;
  address: string;
  status: 'active' | 'inactive';
  units: number;
  residents: number;
  guests: number;
  createdAt: string;
  updatedAt: string;
}

export interface Resident {
  _id: string;
  name: string;
  email: string;
  phone: string;
  unit: string;
  status: 'active' | 'inactive';
  estateId: Estate | string;
  createdAt: string;
  updatedAt: string;
}

export interface Guest {
  _id: string;
  name: string;
  email: string;
  phone: string;
  residentId: Resident | string;
  estateId: Estate | string;
  checkIn: string;
  checkOut: string;
  actualCheckIn?: string;
  actualCheckOut?: string;
  status: 'scheduled' | 'checked-in' | 'checked-out';
  accessCode: string;
  purpose: string;
  createdAt: string;
  updatedAt: string;
}

export interface Report {
  _id: string;
  title: string;
  type: 'visitor' | 'incident' | 'maintenance';
  status: 'pending' | 'processing' | 'ready' | 'failed';
  description: string;
  lastGenerated: string;
  format: 'PDF' | 'Excel' | 'CSV';
  fileUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  unitNumber?: string;
}

export interface UserPreferences {
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsAlerts: boolean;
  theme: 'light' | 'dark';
  language: string;
  timezone: string;
}

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  passwordLastChanged: string;
  activeSessions: number;
}

export interface DashboardStats {
  totalEstates: number;
  totalResidents: number;
  activeGuests: number;
  pendingReports: number;
  occupancyRate: number;
  guestActivity: {
    checkedIn: number;
    scheduled: number;
    checkedOut: number;
  };
  recentActivity: Activity[];
}

export interface Activity {
  id: string;
  type: 'guest_checkin' | 'guest_checkout' | 'resident_added' | 'estate_created';
  description: string;
  timestamp: string;
}

export interface EstateDashboardStats {
  estate: {
    id: string;
    name: string;
    address: string;
  };
  totalUnits: number;
  totalResidents: number;
  activeGuests: number;
  occupancyRate: number;
  guestActivity: {
    today: number;
    thisWeek: number;
    thisMonth: number;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  details?: Record<string, string>;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface AuthResponse {
  admin: User;
  estate: Estate;
} 
 