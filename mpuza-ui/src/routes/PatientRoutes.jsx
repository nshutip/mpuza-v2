import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from '../pages/patient/Dashboard';
import BookAppointment from '../pages/patient/BookAppointment';
import Diagnosis from '../pages/patient/Diagnosis';
import Profile from '../pages/patient/Profile';
import AppointmentHistory from '../pages/patient/AppointmentHistory';
import MedicalRecords from '../pages/patient/MedicalRecords';
import FindInstitutions from  '../pages/patient/FindInstitutions'
import AppointmentRoutes from './AppointmentRoutes';

const PatientRoutes = () => {
  return (
    <Routes>
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="book" element={<BookAppointment />} />
      <Route path="diagnosis" element={<Diagnosis />} />
      <Route path="profile" element={<Profile />} />
      <Route path="history" element={<AppointmentHistory />} />
      <Route path="records" element={<MedicalRecords />} />
      <Route path="appointments/*" element={<AppointmentRoutes />} />
      <Route path="find-institution/*" element={<FindInstitutions />} />
      
      {/* Catch-all fallback */}
      <Route path="*" element={<Navigate to="/patient/dashboard" />} />
    </Routes>
  );
};

export default PatientRoutes;
