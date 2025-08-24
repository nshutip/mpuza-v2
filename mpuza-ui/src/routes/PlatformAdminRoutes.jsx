import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from '../pages/platform_admin/Dashboard';
import Users from '../pages/platform_admin/Users';
import Institutions from '../pages/platform_admin/Institutions';
import Services from '../pages/platform_admin/Services';
import Specialties from '../pages/platform_admin/Specialties';
import Analytics from '../pages/platform_admin/Analytics';
import Settings from '../pages/platform_admin/Settings';

const PlatformAdminRoutes = () => {
  return (
    <Routes>
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="users" element={<Users />} />
      <Route path="institutions" element={<Institutions />} />
      <Route path="services" element={<Services />} />
      <Route path="specialties" element={<Specialties />} />
      <Route path="analytics" element={<Analytics />} />
      <Route path="settings" element={<Settings />} />
      
      {/* Catch-all fallback */}
      <Route path="*" element={<Navigate to="/platform-admin/dashboard" />} />
    </Routes>
  );
};

export default PlatformAdminRoutes;
