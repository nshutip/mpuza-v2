import React, { createContext, useState } from 'react';

export const AuthContext = createContext();

const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    const stored = localStorage.getItem('auth');
    return stored ? JSON.parse(stored) : null;
  });

  const [loading, setLoading] = useState(false);

  // Get user role from auth data - handle institution staff roles properly
  const getUserRole = () => {
    if (!auth) return null;
    
    // If user is institution_staff, return their specific institution role
    if (auth.user?.role === 'institution_staff' && auth.user?.institutionRole) {
      return auth.user.institutionRole; // 'institution_admin' or 'institution_manager'
    }
    
    return auth.user?.role || auth.role;
  };

  // Get the base user role (without institution-specific role)
  const getBaseUserRole = () => {
    if (!auth) return null;
    return auth.user?.role || auth.role;
  };

  // Get user profile data
  const getUserProfile = () => {
    if (!auth) return null;
    return auth.user || auth;
  };

  // Check if user has specific role
  const hasRole = (role) => {
    const userRole = getUserRole();
    return userRole === role;
  };

  // Check if user has any of the specified roles
  const hasAnyRole = (roles) => {
    const userRole = getUserRole();
    return roles.includes(userRole);
  };

  // Check if user is institution staff (either admin or manager)
  const isInstitutionStaff = () => {
    const baseRole = getBaseUserRole();
    return baseRole === 'institution_staff';
  };

  // Get dashboard path based on user role
  const getDashboardPath = () => {
    const role = getUserRole();
    switch (role) {
      case 'patient':
        return '/patient/dashboard';
      case 'doctor':
        return '/doctor/dashboard';
      case 'platform_admin':
        return '/platform-admin/dashboard';
      case 'institution_admin':
        return '/institution-admin/dashboard';
      case 'institution_manager':
        return '/institution-manager/dashboard';
      default:
        return '/login';
    }
  };

  const login = (data) => {
    localStorage.setItem('auth', JSON.stringify(data));
    setAuth(data);
  };

  const logout = () => {
    localStorage.removeItem('auth');
    setAuth(null);
  };

  const updateProfile = (profileData) => {
    if (auth) {
      const updatedAuth = {
        ...auth,
        user: { ...auth.user, ...profileData }
      };
      localStorage.setItem('auth', JSON.stringify(updatedAuth));
      setAuth(updatedAuth);
    }
  };

  const value = {
    auth,
    login,
    logout,
    loading,
    setLoading,
    getUserRole,
    getBaseUserRole,
    getUserProfile,
    hasRole,
    hasAnyRole,
    isInstitutionStaff,
    getDashboardPath,
    updateProfile,
    isAuthenticated: !!auth?.token
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
