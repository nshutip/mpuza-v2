import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from '../pages/doctor/Dashboard';
import Appointments from '../pages/doctor/Appointments';
import Patients from '../pages/doctor/Patients';
import Schedule from '../pages/doctor/Schedule';
import Profile from '../pages/doctor/Profile';
import MedicalRecords from '../pages/doctor/MedicalRecords';

const DoctorRoutes = () => {
  return (
    <Routes>
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="appointments" element={<Appointments />} />
      <Route path="patients" element={<Patients />} />
      <Route path="schedule" element={<Schedule />} />
      <Route path="profile" element={<Profile />} />
      <Route path="medical-records" element={<MedicalRecords />} />
      
      {/* Catch-all fallback */}
      <Route path="*" element={<Navigate to="/doctor/dashboard" />} />
    </Routes>
  );
};

export default DoctorRoutes;
