import React, { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

const ProtectedRoute = ({ children, requiredRole = null, allowedRoles = null }) => {
  const { auth, getUserRole, getBaseUserRole, getDashboardPath } = useContext(AuthContext);
  const location = useLocation();

  // Check if user is authenticated
  if (!auth?.token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const userRole = getUserRole();
  const baseUserRole = getBaseUserRole();

  // If no role requirements, allow access
  if (!requiredRole && !allowedRoles) {
    return children;
  }

  // Special handling for institution staff routes
  if (baseUserRole === 'institution_staff') {
    // Check if user is trying to access institution routes
    if (allowedRoles && allowedRoles.some(role => role.startsWith('institution_'))) {
      // Allow access if user has the specific institution role
      if (allowedRoles.includes(userRole)) {
        return children;
      }
    }
  }

  // Check specific role requirement
  if (requiredRole && userRole !== requiredRole) {
    const dashboardPath = getDashboardPath();
    return <Navigate to={dashboardPath} replace />;
  }

  // Check if user has any of the allowed roles
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    const dashboardPath = getDashboardPath();
    return <Navigate to={dashboardPath} replace />;
  }

  return children;
};

export default ProtectedRoute;
