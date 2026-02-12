import { useState, useEffect } from 'react';
import { 
  Estate, 
  Resident, 
  Guest, 
  Report, 
  DashboardStats, 
  EstateDashboardStats 
} from '../types/estate';
import { 
  estateService,
  residentService,
  guestService,
  reportsService,
  dashboardService
} from '../services/estateService';

export function useEstates() {
  const [estates, setEstates] = useState<Estate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEstates = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await estateService.getAll();
      
      if (response.success && response.data) {
        // The API returns { data: { estate: {...}, admin: {...}, ... } }
        // Extract the estate from the nested structure
        const estate = (response.data as any).estate;
        if (estate) {
          setEstates([estate]); // Wrap single estate in array for dropdown
        } else {
          setError('No estate data found');
        }
      } else {
        setError(response.error || 'Failed to fetch estates');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch estates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEstates();
  }, []);

  return { estates, loading, error, refetch: fetchEstates };
}

export function useResidents(estateId?: string) {
  const [residents, setResidents] = useState<Resident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResidents = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await residentService.getAll({ status: 'active' });
      
      console.log('fetchResidents response:', response);
      
      if (response.success && response.data) {
        // The API returns { data: { residents: [...], pagination: {...} } }
        const residentsData = (response.data as any).residents || response.data.data || [];
        console.log('Extracted residents:', residentsData);
        setResidents(residentsData);
      } else {
        setError(response.error || 'Failed to fetch residents');
      }
    } catch (err) {
      console.error('fetchResidents error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch residents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResidents();
  }, [estateId]);

  return { residents, loading, error, refetch: fetchResidents };
}

export function useGuests(residentId?: string, estateId?: string) {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGuests = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await guestService.getAll({ residentId, estateId });
      
      console.log('fetchGuests response:', response);
      
      if (response.success && response.data) {
        // The API returns { data: { guests: [...], pagination: {...} } }
        const guestsData = (response.data as any).guests || response.data.data || [];
        console.log('Extracted guests:', guestsData);
        setGuests(guestsData);
      } else {
        setError(response.error || 'Failed to fetch guests');
      }
    } catch (err) {
      console.error('fetchGuests error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch guests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuests();
  }, [residentId, estateId]);

  return { guests, loading, error, refetch: fetchGuests };
}

export function useReports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await reportsService.getAll();
      
      if (response.success && response.data) {
        setReports(response.data.reports || []);
      } else {
        setError(response.error || 'Failed to fetch reports');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  return { reports, loading, error, refetch: fetchReports };
}

export function useDashboardStats(estateId?: string, period?: string) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardService.getStats({ estateId, period });
      
      if (response.success && response.data) {
        setStats(response.data);
      } else {
        setError(response.error || 'Failed to fetch dashboard stats');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [estateId, period]);

  return { stats, loading, error, refetch: fetchStats };
}

export function useEstateDashboardStats(estateId: string) {
  const [stats, setStats] = useState<EstateDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardService.getEstateStats(estateId);
      
      if (response.success && response.data) {
        setStats(response.data);
      } else {
        setError(response.error || 'Failed to fetch estate dashboard stats');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch estate dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (estateId) {
      fetchStats();
    }
  }, [estateId]);

  return { stats, loading, error, refetch: fetchStats };
}

// Individual CRUD hooks for better component integration
export function useEstateOperations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createEstate = async (data: { name: string; address: string; units: number }) => {
    try {
      setLoading(true);
      setError(null);
      const response = await estateService.update(data);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to create estate');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create estate';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateEstate = async (_id: string, data: { name?: string; address?: string; units?: number }) => {
    try {
      setLoading(true);
      setError(null);
      const response = await estateService.update(data);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to update estate');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update estate';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteEstate = async (_id: string) => {
    setError('Estate delete is not supported by the API');
    throw new Error('Estate delete is not supported');
  };

  return { createEstate, updateEstate, deleteEstate, loading, error };
}

export function useResidentOperations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createResident = async (data: { 
    name: string; 
    email: string; 
    phone: string; 
    unit: string;
    estateId: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const response = await residentService.create(data);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to create resident');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create resident';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateResident = async (id: string, data: { 
    name?: string; 
    phone?: string; 
    unit?: string; 
    status?: 'active' | 'inactive';
  }) => {
    try {
      setLoading(true);
      setError(null);
      const response = await residentService.update(id, data);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to update resident');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update resident';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteResident = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await residentService.delete(id);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to delete resident');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete resident';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return { createResident, updateResident, deleteResident, loading, error };
}

export function useGuestOperations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createGuest = async (data: {
    name: string;
    email: string;
    phone: string;
    residentId: string;
    checkIn: string;
    checkOut: string;
    purpose: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const response = await guestService.create(data);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to create guest');
      }
      
      return response.data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create guest');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateGuest = async (id: string, data: {
    name?: string;
    email?: string;
    phone?: string;
    checkIn?: string;
    checkOut?: string;
    purpose?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const response = await guestService.update(id, data);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to update guest');
      }
      
      return response.data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update guest');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteGuest = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await guestService.delete(id);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to delete guest');
      }
      
      return response.data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete guest');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const checkInGuest = async (id: string, accessCode: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await guestService.checkIn(id, accessCode);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to check in guest');
      }
      
      return response.data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to check in guest');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const checkOutGuest = async (id: string, accessCode: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await guestService.checkOut(id, accessCode);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to check out guest');
      }
      
      return response.data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to check out guest');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    createGuest,
    updateGuest,
    deleteGuest,
    checkInGuest,
    checkOutGuest,
    loading,
    error,
  };
} 
 