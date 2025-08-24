import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import PatientRoutes from './routes/PatientRoutes';
import DoctorRoutes from './routes/DoctorRoutes';
import PlatformAdminRoutes from './routes/PlatformAdminRoutes';
import InstitutionAdminRoutes from './routes/InstitutionAdminRoutes';
import InstitutionManagerRoutes from './routes/InstitutionManagerRoutes';
import Login from './pages/Login';
import TestAuth from './pages/TestAuth';
import ProtectedRoute from './routes/ProtectedRoutes';

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/test-auth" element={<TestAuth />} />
        
        {/* Patient Routes */}
        <Route 
          path="/patient/*" 
          element={
            <ProtectedRoute allowedRoles={['patient']}>
              <PatientRoutes />
            </ProtectedRoute>
          } 
        />
        
        {/* Doctor Routes */}
        <Route 
          path="/doctor/*" 
          element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <DoctorRoutes />
            </ProtectedRoute>
          } 
        />
        
        {/* Platform Admin Routes */}
        <Route 
          path="/platform-admin/*" 
          element={
            <ProtectedRoute allowedRoles={['platform_admin']}>
              <PlatformAdminRoutes />
            </ProtectedRoute>
          } 
        />
        
        {/* Institution Admin Routes - Allow institution_staff with institution_admin role */}
        <Route 
          path="/institution-admin/*" 
          element={
            <ProtectedRoute allowedRoles={['institution_admin']}>
              <InstitutionAdminRoutes />
            </ProtectedRoute>
          } 
        />
        
        {/* Institution Manager Routes - Allow institution_staff with institution_manager role */}
        <Route 
          path="/institution-manager/*" 
          element={
            <ProtectedRoute allowedRoles={['institution_manager']}>
              <InstitutionManagerRoutes />
            </ProtectedRoute>
          } 
        />
        
        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/login" />} />
        
        {/* Catch-all fallback */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
};

export default App;