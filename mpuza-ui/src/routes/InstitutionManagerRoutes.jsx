import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from '../pages/institution_manager/Dashboard';
import Schedule from '../pages/institution_manager/Schedule';
import Appointments from '../pages/institution_manager/Appointments';
import Patients from '../pages/institution_manager/Patients';
import Resources from '../pages/institution_manager/Resources';
import Reports from '../pages/institution_manager/Reports';
import Profile from '../pages/institution_manager/Profile';

const InstitutionManagerRoutes = () => {
  return (
    <Routes>
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="schedule" element={<Schedule />} />
      <Route path="appointments" element={<Appointments />} />
      <Route path="patients" element={<Patients />} />
      <Route path="resources" element={<Resources />} />
      <Route path="reports" element={<Reports />} />
      <Route path="profile" element={<Profile />} />
      
      {/* Catch-all fallback */}
      <Route path="*" element={<Navigate to="/institution-manager/dashboard" />} />
    </Routes>
  );
};

export default InstitutionManagerRoutes;
