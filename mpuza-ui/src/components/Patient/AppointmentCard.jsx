// import React from 'react';
// import moment from 'moment';

// const statusColors = {
//   Completed: 'text-green-600 bg-green-100',
//   Upcoming: 'text-blue-600 bg-blue-100',
//   Cancelled: 'text-red-600 bg-red-100',
// };

// const AppointmentCard = ({ appointment }) => {
//   const {
//     doctorName,
//     specialty,
//     institution,
//     date,
//     status,
//   } = appointment;

//   const formattedDate = moment(date).format('dddd, MMMM D, YYYY');
//   const formattedTime = moment(date).format('h:mm A');

//   return (
//     <div className="bg-white shadow-md rounded-lg p-4 border border-gray-100">
//       <div className="flex justify-between items-center">
//         <div>
//           <h3 className="text-lg font-semibold text-gray-800">{doctorName}</h3>
//           <p className="text-sm text-gray-600">{specialty}</p>
//           <p className="text-sm text-gray-600">{institution}</p>
//           <p className="text-sm text-gray-500 mt-1">
//             {formattedDate} at {formattedTime}
//           </p>
//         </div>

//         <span
//           className={`px-3 py-1 text-sm rounded-full font-medium ${statusColors[status] || 'text-gray-600 bg-gray-100'}`}
//         >
//           {status}
//         </span>
//       </div>
//     </div>
//   );
// };

// export default AppointmentCard;

// src/components/patient/AppointmentCard.jsx
import React from 'react';

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return {
    day: date.getDate(),
    month: date.toLocaleString('default', { month: 'long' }),
    year: date.getFullYear(),
  };
};

const AppointmentCard = ({ appointment }) => {
  const { day, month, year } = formatDate(appointment.appointmentDate);
  const doctor = appointment?.doctorId?.userId;

  return (
    <div className="flex space-x-4 p-3 bg-gray-50 rounded-lg">
      <div className="text-center bg-blue-100 p-2 rounded">
        <p className="text-2xl font-bold">{day}</p>
        <p>{month}</p>
        <p>{year}</p>
      </div>
      <div>
        <p><strong>Doctor:</strong> {doctor?.firstName} {doctor?.lastName}</p>
        <p><strong>Department:</strong> {appointment?.doctorId?.department}</p>
        <p><strong>Time:</strong> {appointment?.appointmentTime}</p>
      </div>
    </div>
  );
};

export default AppointmentCard;
