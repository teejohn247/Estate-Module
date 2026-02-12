import { useReducer, useEffect, useCallback } from 'react';
import { User, Estate } from '../types/estate';
import { authService } from '../services/api';

interface AuthState {
  user: User | null;
  estate: Estate | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

type AuthAction =
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: { user: User; estate: Estate } }
  | { type: 'AUTH_FAILURE'; payload: string }
  | { type: 'AUTH_RESET' }
  | { type: 'AUTH_CLEAR_ERROR' }
  | { type: 'UPDATE_USER'; payload: User };

const initialState: AuthState = {
  user: null,
  estate: null,
  isAuthenticated: false,
  loading: true,
  error: null,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        loading: true,
        error: null,
      };
    case 'AUTH_SUCCESS':
      return {
        user: action.payload.user,
        estate: action.payload.estate,
        isAuthenticated: true,
        loading: false,
        error: null,
      };
    case 'AUTH_FAILURE':
      return {
        user: null,
        estate: null,
        isAuthenticated: false,
        loading: false,
        error: action.payload,
      };
    case 'AUTH_RESET':
      return {
        ...initialState,
        loading: false,
      };
    case 'AUTH_CLEAR_ERROR':
      return { ...state, error: null };
    case 'UPDATE_USER':
      return {
        ...state,
        user: action.payload,
      };
    default:
      return state;
  }
}

export function useAuth() {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const verifyAuth = useCallback(async () => {
    const token = localStorage.getItem('estate_token');
    
    console.log('verifyAuth called, token exists:', !!token);
    
    if (!token) {
      console.log('No token found, resetting auth');
      dispatch({ type: 'AUTH_RESET' });
      return;
    }

    dispatch({ type: 'AUTH_START' });

    try {
      const response = await authService.verifyToken();
      console.log('verifyToken response:', response);
      
      if (response.success && response.data) {
        console.log('Response data structure:', {
          hasAdmin: !!response.data.admin,
          hasUser: !!(response.data as any).user,
          hasEstate: !!response.data.estate,
          data: response.data
        });
        
        // Handle both possible response structures
        const user = response.data.admin || (response.data as any).user;
        let estate = response.data.estate;
        
        // Normalize estate data: convert 'id' to '_id' if needed
        if (estate && estate.id && !estate._id) {
          console.log('Normalizing estate data: converting id to _id');
          estate = {
            ...estate,
            _id: estate.id,
          };
        }
        
        if (!estate) {
          console.warn('No estate found in verify response. Trying to get from localStorage...');
          const storedEstate = localStorage.getItem('estate');
          if (storedEstate) {
            try {
              const parsedEstate = JSON.parse(storedEstate);
              console.log('Found estate in localStorage:', parsedEstate);
              dispatch({
                type: 'AUTH_SUCCESS',
                payload: {
                  user,
                  estate: parsedEstate,
                },
              });
              return;
            } catch (e) {
              console.error('Failed to parse stored estate:', e);
            }
          }
        }
        
        console.log('Dispatching AUTH_SUCCESS with user and estate:', { user, estate });
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: {
            user,
            estate,
          },
        });
      } else {
        console.error('Verify failed:', response.error);
        localStorage.removeItem('estate_token');
        dispatch({
          type: 'AUTH_FAILURE',
          payload: response.error || 'Token verification failed',
        });
      }
    } catch (error) {
      console.error('verifyAuth error:', error);
      localStorage.removeItem('estate_token');
      dispatch({
        type: 'AUTH_FAILURE',
        payload: error instanceof Error ? error.message : 'Authentication failed',
      });
    }
  }, []);

  // Verify auth on mount
  useEffect(() => {
    verifyAuth();
  }, [verifyAuth]);

  const login = useCallback(async (email: string, password: string) => {
    dispatch({ type: 'AUTH_START' });

    try {
      const response = await authService.login(email, password);
      console.log('Login response:', response);

      if (response.success && response.data) {
        let { token, admin, estate } = response.data;
        console.log('Login successful, storing data:', { admin, estate });
        
        // Normalize estate data: convert 'id' to '_id' if needed
        if (estate && estate.id && !estate._id) {
          console.log('Normalizing estate data: converting id to _id');
          estate = {
            ...estate,
            _id: estate.id,
          };
        }
        
        // Store token and data in localStorage
        localStorage.setItem('estate_token', token);
        localStorage.setItem('estateAdmin', JSON.stringify(admin));
        localStorage.setItem('estate', JSON.stringify(estate));
        
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: { user: admin, estate },
        });

        return { success: true };
      } else {
        console.error('Login failed:', response.error);
        dispatch({
          type: 'AUTH_FAILURE',
          payload: response.error || 'Login failed',
        });
        return { success: false, error: response.error || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      dispatch({
        type: 'AUTH_FAILURE',
        payload: errorMessage,
      });
      return { success: false, error: errorMessage };
    }
  }, []);

  const logout = useCallback(async () => {
    dispatch({ type: 'AUTH_START' });

    try {
      await authService.logout();
    } catch (error) {
      console.warn('Logout API call failed:', error);
    } finally {
      // Clear all stored auth data
      localStorage.removeItem('estate_token');
      localStorage.removeItem('estateAdmin');
      localStorage.removeItem('estate');
      dispatch({ type: 'AUTH_RESET' });
    }
  }, []);

  const updateUser = useCallback((user: User) => {
    dispatch({ type: 'UPDATE_USER', payload: user });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'AUTH_CLEAR_ERROR' });
  }, []);

  return {
    ...state,
    login,
    logout,
    updateUser,
    clearError,
    verifyAuth,
  };
} 
 