// src/components/patient/UpcomingAppointmentCard.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import BookOnlineIcon from '@mui/icons-material/BookOnline';
import Button from '@mui/material/Button';

const UpcomingAppointmentCard = () => {
  // Dummy content (replace with logic later)
  const hasAppointment = false;

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold text-center mb-4">Upcoming Appointment</h3>
      {hasAppointment ? (
        <div className="flex gap-4">
          <div className="text-center bg-blue-100 text-blue-800 p-3 rounded-lg w-20">
            <p className="text-xl font-bold">25</p>
            <p>Aug</p>
            <p>2025</p>
          </div>
          <div>
            <p><strong>Doctor:</strong> Dr. Jean Bizimana</p>
            <p><strong>Department:</strong> Internal Medicine</p>
            <p><strong>Time:</strong> 10:30 AM</p>
          </div>
        </div>
      ) : (
        <div className="text-center">
          <p className="font-semibold mb-2">You have no upcoming appointments.</p>
          <p className="mb-4">Would you like to book one?</p>
          <Button
            variant="contained"
            color="success"
            startIcon={<BookOnlineIcon />}
            component={NavLink}
            to="/appointments"
          >
            Book Now
          </Button>
        </div>
      )}
    </div>
  );
};

export default UpcomingAppointmentCard;
