// src/components/patient/DiagnosisHistoryCard.jsx
import React from 'react';

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return {
    day: date.getDate(),
    month: date.toLocaleString('default', { month: 'long' }),
    year: date.getFullYear(),
  };
};

const DiagnosisHistoryCard = ({ prescription }) => {
  const { appointmentId } = prescription;
  const { day, month, year } = formatDate(appointmentId.appointmentDate);
  const doctor = appointmentId?.doctorId?.userId;

  return (
    <div className="flex space-x-4 p-3 bg-gray-50 rounded-lg">
      <div className="text-center bg-green-100 p-2 rounded">
        <p className="text-2xl font-bold">{day}</p>
        <p>{month}</p>
        <p>{year}</p>
      </div>
      <div>
        <p><strong>Doctor:</strong> {doctor?.firstName} {doctor?.lastName}</p>
        <p><strong>Department:</strong> {appointmentId?.doctorId?.department}</p>
        <p><strong>Doctor's Remarks:</strong> {prescription?.remarks}</p>
      </div>
    </div>
  );
};

export default DiagnosisHistoryCard;
