const { verifyPatient, verifyDoctor, verifyInstitutionStaff } = require('../middleware/authMiddleware');
const { Appointment, DoctorInstitution, Doctor, Institution, Patient, Availability, InstitutionStaff, User } = require('../models');
const { Op } = require('sequelize');

// CREATE APPOINTMENT (Patient)
exports.createAppointment = async (req, res) => {
  try {
    const { doctor_id, institution_id, appointment_date, appointment_time, purpose, notes } = req.body;
    const patient_id = req.patientDetails.patient_id;

    // Validate required fields
    if (!doctor_id || !institution_id || !appointment_date || !appointment_time) {
      return res.status(400).json({ 
        message: 'Missing required fields',
        required: ['doctor_id', 'institution_id', 'appointment_date', 'appointment_time'],
        received: { doctor_id, institution_id, appointment_date, appointment_time }
      });
    }

    // 1. Validate doctor belongs to that institution
    const doctorInstitution = await DoctorInstitution.findOne({
      where: {
        doctor_id,
        institution_id,
        activated: true,
      }
    });

    if (!doctorInstitution) {
      return res.status(400).json({ message: 'Doctor is not available at this institution.' });
    }

    // 2. Check doctor's availability on the given date & time
    const dateObj = new Date(appointment_date);
    const dayOfWeekInt = dateObj.getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    // Convert integer day of week to string for ENUM comparison
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayOfWeek = dayNames[dayOfWeekInt];

    const doctorAvailable = await Availability.findOne({
      where: {
        doctorId: doctor_id,
        institutionId: institution_id,
        dayOfWeek: dayOfWeek,
        startTime: { [Op.lte]: appointment_time },
        endTime: { [Op.gte]: appointment_time },
      }
    });

    if (!doctorAvailable) {
      return res.status(400).json({ message: 'Doctor is not available at the selected time.' });
    }

    // 3. Check for conflicting appointments for this doctor
    const doctorConflict = await Appointment.findOne({
      where: {
        doctor_id,
        institution_id,
        appointment_date,
        appointment_time,
        status: { [Op.in]: ['pending', 'confirmed'] }
      }
    });

    if (doctorConflict) {
      return res.status(409).json({ message: 'The doctor already has an appointment at this time.' });
    }

    // 4. Check for conflicting appointments for this patient
    const patientConflict = await Appointment.findOne({
      where: {
        patient_id,
        appointment_date,
        appointment_time,
        status: { [Op.in]: ['pending', 'confirmed'] }
      }
    });

    if (patientConflict) {
      return res.status(409).json({ message: 'You already have an appointment at this time.' });
    }

    // 5. Create the appointment
    const appointment = await Appointment.create({
      doctor_id,
      institution_id,
      patient_id,
      appointment_date,
      appointment_time,
      purpose,
      notes,
      status: 'pending'
    });

    res.status(201).json({ message: 'Appointment created successfully.', appointment });

  } catch (error) {
    console.error('Error creating appointment:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// GET ALL APPOINTMENTS FOR CURRENT USER (ROLE-BASED)
exports.getMyAppointments = async (req, res, next) => {
    try {
      const { role, userId } = req.user;
  
      let whereClause = {};
      if (role === 'patient') {
        // Get patient details directly
        const patient = await Patient.findOne({
          where: { user_id: userId }
        });
        
        if (!patient) {
          return res.status(403).json({ message: 'Access denied: You are not a patient' });
        }
        
        whereClause.patient_id = patient.id;
      } else if (role === 'doctor') {
        // Get doctor details directly
        const doctor = await Doctor.findOne({
          where: { user_id: userId }
        });
        
        if (!doctor) {
          return res.status(403).json({ message: 'Access denied: You are not linked to any institution or not activated' });
        }
        
        whereClause.doctor_id = doctor.id;
      } else if (role === 'institution_staff') {

        
        // Verify staff belongs to this institution
        const staff = await InstitutionStaff.findOne({
          where: {
            user_id: userId,
            activated: true
          }
        });
        
        if (!staff) {
          return res.status(403).json({ message: 'Unauthorized: Not institution staff for this institution' });
        }
        
        whereClause.institution_id = staff.institution_id;
      } else {
        return res.status(403).json({ message: 'Unauthorized role for viewing appointments.' });
      }
  
      const appointments = await Appointment.findAll({
        where: whereClause,
        include: [
          { 
            model: Doctor, 
            attributes: ['id', 'user_id'],
            include: [
              { 
                model: User, 
                attributes: ['id', 'first_name', 'last_name', 'email'],
                as: 'user'
              }
            ]
          },
          { 
            model: Patient, 
            attributes: ['id', 'user_id'],
            include: [
              { 
                model: User, 
                attributes: ['id', 'first_name', 'last_name', 'email']
              }
            ]
          },
          { model: Institution, attributes: ['id', 'name'] }
        ],
        order: [['appointment_date', 'DESC'], ['appointment_time', 'DESC']]
      });

      res.status(200).json({ appointments });
    } catch (error) {
      console.error('Error fetching appointments:', error);
      return res.status(500).json({ message: 'Internal server error.' });
    }
};

exports.confirmAppointment = async (req, res) => {
    try {
      const { role, userId } = req.user;
      const { appointmentId } = req.params;
  
      const appointment = await Appointment.findByPk(appointmentId);
      if (!appointment) {
        return res.status(404).json({ message: 'Appointment not found.' });
      }
  
      if (appointment.status !== 'pending') {
        return res.status(400).json({ message: 'Only pending appointments can be confirmed.' });
      }
  
      let confirmedBy = null;
  
      if (role === 'doctor') {
        const doctor = await Doctor.findOne({ where: { user_id: userId } });
        if (!doctor || appointment.doctor_id !== doctor.id) {
          return res.status(403).json({ message: 'You are not authorized to confirm this appointment.' });
        }
        confirmedBy = 'doctor';
  
      } else if (role === 'institution_staff') {
        const staff = await InstitutionStaff.findOne({
          where: { user_id: userId, institution_id: appointment.institution_id, activated: true }
        });
  
        if (!staff) {
          return res.status(403).json({ message: 'You are not authorized to confirm appointments for this institution.' });
        }
  
        confirmedBy = 'institution_admin';
  
      } else {
        return res.status(403).json({ message: 'Only doctors or institution staff can confirm appointments.' });
      }
  
      appointment.status = 'confirmed';
      appointment.confirmed_by = confirmedBy;
      appointment.confirmation_time = new Date();
      await appointment.save();
  
      res.status(200).json({ message: 'Appointment confirmed successfully.', appointment });
    } catch (error) {
      console.error('Error confirming appointment:', error);
      return res.status(500).json({ message: 'Internal server error.' });
    }
};

exports.getAppointmentById = async (req, res) => {
    try {
      const { role, userId } = req.user;
      const { appointmentId } = req.params;
  
      const appointment = await Appointment.findByPk(appointmentId, {
        include: [
          { 
            model: Patient, 
            attributes: ['id', 'user_id'],
            include: [
              { 
                model: User, 
                attributes: ['id', 'first_name', 'last_name', 'email']
              }
            ]
          },
          { 
            model: Doctor, 
            attributes: ['id', 'user_id'],
            include: [
              { 
                model: User, 
                attributes: ['id', 'first_name', 'last_name', 'email'],
                as: 'user'
              }
            ]
          },
          { model: Institution, attributes: ['id', 'name'] }
        ]
      });
  
      if (!appointment) {
        return res.status(404).json({ message: 'Appointment not found.' });
      }
  
      // Access checks
      const isPatient = role === 'patient' && appointment.Patient?.user_id === userId;
      const isDoctor = role === 'doctor' && appointment.Doctor?.user_id === userId;
  
      let isInstitutionStaff = false;
      if (role === 'institution_staff') {
        const staff = await InstitutionStaff.findOne({
          where: {
            user_id: userId,
            institution_id: appointment.institution_id,
            activated: true
          }
        });
        isInstitutionStaff = !!staff;
      }
  
      if (!isPatient && !isDoctor && !isInstitutionStaff) {
        return res.status(403).json({ message: 'You are not authorized to view this appointment.' });
      }
  
      res.status(200).json({ appointment });
    } catch (error) {
      console.error('Error fetching appointment by ID:', error);
      return res.status(500).json({ message: 'Internal server error.' });
    }
};

// ✅ CANCEL APPOINTMENT (Patient, Doctor, or Institution Staff)
exports.cancelAppointment = async (req, res) => {
  try {
    const { role, userId } = req.user;
    const { appointmentId } = req.params;
    const { reason } = req.body;

    const appointment = await Appointment.findByPk(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    // Check if appointment can be cancelled
    if (appointment.status === 'cancelled' || appointment.status === 'completed') {
      return res.status(400).json({ message: 'Appointment cannot be cancelled in its current status.' });
    }

    // Access checks - need to look up patient/doctor records first
    let isPatient = false;
    let isDoctor = false;
    
    if (role === 'patient') {
      const patient = await Patient.findOne({ where: { user_id: userId } });
      if (patient) {
        isPatient = appointment.patient_id === patient.id;
      }
    }
    
    if (role === 'doctor') {
      const doctor = await Doctor.findOne({ where: { user_id: userId } });
      if (doctor) {
        isDoctor = appointment.doctor_id === doctor.id;
      }
    }
    
    let isInstitutionStaff = false;
    if (role === 'institution_staff') {
      const staff = await InstitutionStaff.findOne({
        where: {
          user_id: userId,
          institution_id: appointment.institution_id,
          activated: true
        }
      });
      isInstitutionStaff = !!staff;
    }

    if (!isPatient && !isDoctor && !isInstitutionStaff) {
      return res.status(403).json({ message: 'You are not authorized to cancel this appointment.' });
    }

    appointment.status = 'cancelled';
    // appointment.cancellation_reason = reason;
    // appointment.cancelled_at = new Date();
    // appointment.cancelled_by = role;
    await appointment.save();

    res.status(200).json({ message: 'Appointment cancelled successfully.', appointment });
  } catch (error) {
    console.error('Error cancelling appointment:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// ✅ RESCHEDULE APPOINTMENT (Patient, Doctor, or Institution Staff)
exports.rescheduleAppointment = async (req, res) => {
  try {
    const { role, userId } = req.user;
    const { appointmentId } = req.params;
    const { new_date, new_time, reason } = req.body;

    if (!new_date || !new_time) {
      return res.status(400).json({ message: 'New date and time are required.' });
    }

    const appointment = await Appointment.findByPk(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    // Check if appointment can be rescheduled
    if (appointment.status === 'cancelled' || appointment.status === 'completed') {
      return res.status(400).json({ message: 'Appointment cannot be rescheduled in its current status.' });
    }

    // Access checks - need to look up patient/doctor records first
    let isPatient = false;
    let isDoctor = false;
    
    if (role === 'patient') {
      const patient = await Patient.findOne({ where: { user_id: userId } });
      if (patient) {
        isPatient = appointment.patient_id === patient.id;
      }
    }
    
    if (role === 'doctor') {
      const doctor = await Doctor.findOne({ where: { user_id: userId } });
      if (doctor) {
        isDoctor = appointment.doctor_id === doctor.id;
      }
    }
    
    let isInstitutionStaff = false;
    if (role === 'institution_staff') {
      const staff = await InstitutionStaff.findOne({
        where: {
          user_id: userId,
          institution_id: appointment.institution_id,
          activated: true
        }
      });
      isInstitutionStaff = !!staff;
    }

    if (!isPatient && !isDoctor && !isInstitutionStaff) {
      return res.status(403).json({ message: 'You are not authorized to reschedule this appointment.' });
    }

    // Check doctor availability for new time
    const dateObj = new Date(new_date);
    const dayOfWeekInt = dateObj.getDay();
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayOfWeek = dayNames[dayOfWeekInt];

    const doctorAvailable = await Availability.findOne({
      where: {
        doctorId: appointment.doctor_id,
        institutionId: appointment.institution_id,
        dayOfWeek: dayOfWeek,
        startTime: { [Op.lte]: new_time },
        endTime: { [Op.gte]: new_time },
      }
    });

    if (!doctorAvailable) {
      return res.status(400).json({ message: 'Doctor is not available at the new selected time.' });
    }

    // Check for conflicts
    const conflict = await Appointment.findOne({
      where: {
        doctor_id: appointment.doctor_id,
        institution_id: appointment.institution_id,
        appointment_date: new_date,
        appointment_time: new_time,
        status: { [Op.in]: ['pending', 'confirmed'] },
        id: { [Op.ne]: appointmentId }
      }
    });

    if (conflict) {
      return res.status(409).json({ message: 'The doctor already has an appointment at this time.' });
    }

    // Update appointment
    appointment.appointment_date = new_date;
    appointment.appointment_time = new_time;
    appointment.status = 'pending'; // Reset to pending for confirmation
    appointment.rescheduled_at = new Date();
    appointment.rescheduled_by = role;
    appointment.reschedule_reason = reason;
    await appointment.save();

    res.status(200).json({ message: 'Appointment rescheduled successfully.', appointment });
  } catch (error) {
    console.error('Error rescheduling appointment:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// ✅ COMPLETE APPOINTMENT (Doctor or Institution Staff)
exports.completeAppointment = async (req, res) => {
  try {
    const { role, userId } = req.user;
    const { appointmentId } = req.params;
    const { notes, diagnosis, prescription } = req.body;

    const appointment = await Appointment.findByPk(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    if (appointment.status !== 'confirmed') {
      return res.status(400).json({ message: 'Only confirmed appointments can be completed.' });
    }

    // Only doctors can complete appointments
    if (role !== 'doctor') {
      return res.status(403).json({ message: 'Only doctors can complete appointments.' });
    }

    const doctor = await Doctor.findOne({ where: { user_id: userId } });
    if (!doctor || appointment.doctor_id !== doctor.id) {
      return res.status(403).json({ message: 'You are not authorized to complete this appointment.' });
    }

    appointment.status = 'completed';
    appointment.completed_at = new Date();
    appointment.notes = notes;
    appointment.diagnosis = diagnosis;
    appointment.prescription = prescription;
    await appointment.save();

    res.status(200).json({ message: 'Appointment completed successfully.', appointment });
  } catch (error) {
    console.error('Error completing appointment:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};
  
  
