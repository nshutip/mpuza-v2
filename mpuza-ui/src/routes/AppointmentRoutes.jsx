import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import BookAppointment from '../pages/patient/BookAppointment';
import AppointmentHistory from '../pages/patient/AppointmentHistory';

const AppointmentRoutes = () => {
  return (
    <Routes>
      <Route path="book-appointment" element={<BookAppointment />} />
      <Route path="appointment-history" element={<AppointmentHistory />} />
      <Route path="*" element={<Navigate to="appointment-history" />} />
    </Routes>
  );
};

export default AppointmentRoutes;
