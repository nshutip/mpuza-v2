const express = require('express');
const router = express.Router();
const {
  createAppointment, 
  getAppointmentById, 
  getMyAppointments, 
  confirmAppointment,
  cancelAppointment,
  rescheduleAppointment,
  completeAppointment
} = require('../controllers/appointmentController');
const { authenticate, authorize, verifyPatient } = require('../middleware/authMiddleware');

// All routes below require authentication
router.use(authenticate);

// Create appointment (Patient only) ✅
router.post('/', verifyPatient, createAppointment);

// Get all appointments for the logged-in user (role-based filtering) ✅
router.get('/', getMyAppointments);

// Confirm an appointment (Doctor or Institution Staff) ✅
router.patch('/:appointmentId/confirm', confirmAppointment);

// Cancel an appointment (Patient, Doctor, or Institution Staff) ✅
router.patch('/:appointmentId/cancel', cancelAppointment);

// Reschedule an appointment (Patient, Doctor, or Institution Staff) ✅
router.patch('/:appointmentId/reschedule', rescheduleAppointment);

// Complete an appointment (Doctor only) ✅
router.patch('/:appointmentId/complete', completeAppointment);

// View an appointment by ID (Patient, Doctor, or Institution Staff) ✅
router.get('/:appointmentId', getAppointmentById);

module.exports = router;
