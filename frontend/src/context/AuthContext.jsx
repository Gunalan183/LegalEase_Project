import { useCallback, useContext, useState, useEffect } from 'react';
import { 
  login as loginService,
  register as registerService,
  verifyLoginOTP,
  verifyRegistrationOTP,
  logout as logoutService,
  getCurrentUser,
  isAuthenticated as checkAuth,
  getStoredUser
} from '../services/authService';
import toast from 'react-hot-toast';

import AuthContext from './AuthContextValue';

/**
 * Auth Provider Component
 * Manages global authentication state
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  /**
   * Initialize authentication state
   */
  const initializeAuth = useCallback(async () => {
    try {
      if (checkAuth()) {
        // Get stored user data
        const storedUser = getStoredUser();
        setUser(storedUser);
        setIsAuthenticated(true);
        
        // Optionally fetch fresh user data from server
        try {
          const response = await getCurrentUser();
          if (response.success) {
            setUser(response.data.user);
          }
        } catch (error) {
          console.error('Failed to fetch user data:', error);
        }
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initialize auth state on mount
  useEffect(() => {
    Promise.resolve().then(initializeAuth);
  }, [initializeAuth]);

  /**
   * Apply a successful auth API response to React state.
   * Token/user are already stored in localStorage by the auth service.
   */
  const applyAuthResponse = (response) => {
    if (response?.success && response.data?.user) {
      setUser(response.data.user);
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  /**
   * Login user
   */
  const login = async (credentials) => {
    try {
      const response = await loginService(credentials);
      
      if (applyAuthResponse(response)) {
        toast.success('Login successful!');
        return { success: true, user: response.data.user };
      }
    } catch (error) {
      const message = error.message || 'Login failed';
      toast.error(message);
      return { success: false, message };
    }
  };

  /**
   * Verify login OTP and establish session
   */
  const loginWithOTP = async (credentials) => {
    const response = await verifyLoginOTP(credentials);
    applyAuthResponse(response);
    return response;
  };

  /**
   * Register new user
   */
  const register = async (userData) => {
    try {
      const response = await registerService(userData);
      
      if (applyAuthResponse(response)) {
        toast.success('Registration successful!');
        return { success: true, user: response.data.user };
      }
    } catch (error) {
      const message = error.message || 'Registration failed';
      toast.error(message);
      return { success: false, message };
    }
  };

  /**
   * Verify registration OTP and establish session
   */
  const registerWithOTP = async (userData) => {
    const response = await verifyRegistrationOTP(userData);
    applyAuthResponse(response);
    return response;
  };

  /**
   * Logout user
   */
  const logout = async () => {
    try {
      await logoutService();
      setUser(null);
      setIsAuthenticated(false);
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      // Clear state even if API call fails
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  /**
   * Check if user has specific role
   */
  const hasRole = (role) => {
    return user?.role === role;
  };

  /**
   * Check if user has any of the specified roles
   */
  const hasAnyRole = (roles) => {
    return roles.includes(user?.role);
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    loginWithOTP,
    register,
    registerWithOTP,
    logout,
    hasRole,
    hasAnyRole
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Custom hook to use auth context
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

