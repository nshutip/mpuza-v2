import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from '../pages/institution_admin/Dashboard';
import Staff from '../pages/institution_admin/Staff';
import Doctors from '../pages/institution_admin/Doctors';
import Services from '../pages/institution_admin/Services';
import Appointments from '../pages/institution_admin/Appointments';
import Patients from '../pages/institution_admin/Patients';
import Reports from '../pages/institution_admin/Reports';
import Settings from '../pages/institution_admin/Settings';

const InstitutionAdminRoutes = () => {
  return (
    <Routes>
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="staff" element={<Staff />} />
      <Route path="doctors" element={<Doctors />} />
      <Route path="services" element={<Services />} />
      <Route path="appointments" element={<Appointments />} />
      <Route path="patients" element={<Patients />} />
      <Route path="reports" element={<Reports />} />
      <Route path="settings" element={<Settings />} />
      
      {/* Catch-all fallback */}
      <Route path="*" element={<Navigate to="/institution-admin/dashboard" />} />
    </Routes>
  );
};

export default InstitutionAdminRoutes;
