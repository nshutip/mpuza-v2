import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import axiosInstance from '../../utils/axiosInstance';
import DashboardLayout from '../../layouts/Dashboard';
import BookingWizard from '../../components/Patient/BookingWizard';
import styles from '../../styles/Dashboard.module.css';
import Box from '@mui/material/Box';

const BookAppointment = () => {
  const [step, setStep] = useState(1);
  const [specialties, setSpecialties] = useState([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [institutions, setInstitutions] = useState([]);
  const [selectedInstitution, setSelectedInstitution] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [purpose, setPurpose] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Generate dates for the next 30 days
  const getAvailableDates = () => {
    const today = new Date();
    const validDates = [];
  
    console.log('getAvailableDates called with availableSlots:', availableSlots);
  
    // Only show dates when doctor is actually available
    if (!availableSlots || availableSlots.length === 0) {
      console.log('No availability data, returning empty array');
      return validDates; // Return empty array if no availability data
    }
  
    // Generate dates for the next 30 days
    for (let i = 0; i <= 30; i++) {
      const temp = new Date(today);
      temp.setDate(today.getDate() + i);
      const day = temp.getDay();
      
      // Convert JavaScript day number to day name
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const dayName = dayNames[day];
      
      // Check if this day has availability
      const hasAvailability = availableSlots.some(slot => slot.dayOfWeek === dayName);
      
      if (hasAvailability) {
        validDates.push(temp.toISOString().split('T')[0]);
        console.log(`Date ${temp.toISOString().split('T')[0]} (${dayName}) is available`);
      }
    }
  
    console.log('Generated available dates:', validDates);
    return validDates;
  };
  
  const getNextValidDate = useCallback((offset = 0) => {
    const today = new Date();
    today.setDate(today.getDate() + offset);
    return today.toISOString().split('T')[0];
  }, []);
  
  const generateSlotsForDate = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDay();
    
    // Convert JavaScript day number to day name
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = dayNames[day];
  
    console.log(`generateSlotsForDate called for ${dateString} (${dayName})`);
    console.log('Available slots:', availableSlots);
  
    // If no availability data yet, return empty array
    if (!availableSlots || availableSlots.length === 0) {
      console.log('No availability data, returning empty array');
      return [];
    }
  
    // Find availability for this day of the week
    const matchingSlot = availableSlots.find(slot => slot.dayOfWeek === dayName);
  
    if (!matchingSlot) {
      console.log(`No availability found for ${dayName}`);
      return [];
    }
  
    console.log('Found matching slot:', matchingSlot);
  
    // Ensure the slot has the required properties
    if (!matchingSlot.startTime || !matchingSlot.endTime) {
      console.warn('Invalid slot data:', matchingSlot);
      return [];
    }
  
    // Parse start and end times (they come as "HH:MM:SS" from the database)
    const startTimeStr = matchingSlot.startTime;
    const endTimeStr = matchingSlot.endTime;
    
    console.log('Time strings:', { startTimeStr, endTimeStr });
    
    // Extract hours and minutes, handling both "HH:MM" and "HH:MM:SS" formats
    const startParts = startTimeStr.split(':');
    const endParts = endTimeStr.split(':');
    
    const startHour = parseInt(startParts[0], 10);
    const startMinute = parseInt(startParts[1], 10);
    const endHour = parseInt(endParts[0], 10);
    const endMinute = parseInt(endParts[1], 10);
  
    console.log('Parsed times:', { startHour, startMinute, endHour, endMinute });
  
    // Create base date for the selected date
    const baseDate = new Date(date);
    baseDate.setHours(0, 0, 0, 0);
  
    // Create start and end times for the selected date
    const slotStart = new Date(baseDate);
    slotStart.setHours(startHour, startMinute, 0, 0);
    
    const slotEnd = new Date(baseDate);
    slotEnd.setHours(endHour, endMinute, 0, 0);
  
    console.log('Slot time range:', { slotStart, slotEnd });
  
    // Generate 30-minute slots
    const slots = [];
    const intervalMinutes = 30;
    let current = new Date(slotStart);
  
    while (current < slotEnd) {
      slots.push(new Date(current));
      current = new Date(current.getTime() + intervalMinutes * 60000);
    }
  
    console.log(`Generated ${slots.length} time slots:`, slots);
    return slots;
  };

  const retry = () => {
    setError(null);
    // Retry the last operation based on current step
    if (step === 1) {
      fetchSpecialties();
    } else if (step === 2) {
      fetchDoctors();
    } else if (step === 3) {
      fetchInstitutions();
    } else if (step === 4) {
      fetchSlots();
    }
  };

  const fetchSpecialties = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axiosInstance.get('/specialties');
      setSpecialties(data);
    } catch (err) {
      setError('Failed to load specialties. Please try again.');
      console.error('Error fetching specialties:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDoctors = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axiosInstance.get(`/specialties/${selectedSpecialty}/doctors`);
      setDoctors(data.doctors);
    } catch (err) {
      setError('Failed to load doctors. Please try again.');
      console.error('Error fetching doctors:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedSpecialty]);

  const fetchInstitutions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axiosInstance.get(`/doctors/${selectedDoctor.id}/institutions`);
      setInstitutions(data.institutions);
    } catch (err) {
      setError('Failed to load institutions. Please try again.');
      console.error('Error fetching institutions:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedDoctor]);

  const fetchSlots = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (!selectedDoctor?.id || !selectedInstitution?.id) {
        setError('Doctor and institution must be selected');
        return;
      }
      
      console.log('Fetching availability for:', {
        doctorId: selectedDoctor.id,
        institutionId: selectedInstitution.id
      });
      
      const { data } = await axiosInstance.get(`/availability/${selectedDoctor.id}/institution/${selectedInstitution.id}`);
      
      console.log('Availability API response:', data);
      
      if (data.availability && Array.isArray(data.availability)) {
        setAvailableSlots(data.availability);
        console.log('Available slots loaded:', data.availability);
        
        // Log the structure of each availability record
        data.availability.forEach((slot, index) => {
          console.log(`Slot ${index}:`, {
            dayOfWeek: slot.dayOfWeek,
            startTime: slot.startTime,
            endTime: slot.endTime,
            type: typeof slot.startTime
          });
        });
      } else {
        console.warn('Invalid availability data format:', data);
        setAvailableSlots([]);
      }
    } catch (err) {
      setError('Failed to load available slots. Please try again.');
      console.error('Error fetching slots:', err);
      setAvailableSlots([]);
    } finally {
      setLoading(false);
    }
  }, [selectedDoctor, selectedInstitution]);

  useEffect(() => {
    // Load specialties on mount
    fetchSpecialties();
  }, [fetchSpecialties]);

  useEffect(() => {
    if (selectedSpecialty) {
      fetchDoctors();
    }
  }, [selectedSpecialty, fetchDoctors]);

  useEffect(() => {
    if (selectedDoctor) {
      fetchInstitutions();
    }
  }, [selectedDoctor, fetchInstitutions]);

  useEffect(() => {
    if (selectedDoctor && selectedInstitution) {
      fetchSlots();
    }
  }, [selectedDoctor, selectedInstitution, fetchSlots]);

  // Set default date when step 4 is reached
  useEffect(() => {
    if (step === 4 && !selectedDate) {
      const availableDates = getAvailableDates();
      if (availableDates.length > 0) {
        // Find the first available date that's today or in the future
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const firstAvailableDate = availableDates.find(dateStr => {
          const date = new Date(dateStr);
          return date >= today;
        });
        
        if (firstAvailableDate) {
          setSelectedDate(firstAvailableDate);
        } else {
          setSelectedDate(availableDates[0]); // Fallback to first available date
        }
      }
    }
  }, [step, selectedDate, getAvailableDates]);

  const handleBooking = async () => {
    if (!selectedSlot || !selectedInstitution || !selectedDoctor) {
      alert('Please select all required fields.');
      return;
    }
  
    try {
      setLoading(true);
      const appointmentDate = selectedSlot.toISOString().split('T')[0]; // 'YYYY-MM-DD'
      const appointmentTime = selectedSlot.toTimeString().split(':').slice(0, 2).join(':'); // 'HH:MM'
  
      await axiosInstance.post('/appointments', {
        doctor_id: selectedDoctor.id,
        institution_id: selectedInstitution.id,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
        purpose: purpose || null,
      });
  
      alert('Appointment booked successfully!');
      setStep(1);
      setSelectedSpecialty(null);
      setSelectedDoctor(null);
      setSelectedInstitution(null);
      setSelectedSlot(null);
      setSelectedDate('');
      setPurpose('');
    } catch (error) {
      console.error('Booking failed:', error);
      console.error('Error response:', error.response?.data);
      alert(`Failed to book appointment: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout 
      title="Book Appointment"
      sidebarItems={[
        { label: 'Dashboard', path: '/patient/dashboard' },
        { label: 'Book Appointment', path: '/patient/book' },
        { label: 'My Appointments', path: '/patient/appointments' },
        { label: 'Profile', path: '/patient/profile' },
      ]}
      userRole="patient"
    >
      <Box className={styles.dashboard}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Book an Appointment</h2>
          <p className={styles.appointmentInfo}>
            Follow the steps below to schedule your appointment with a healthcare provider.
          </p>
          
          <BookingWizard
            step={step}
            setStep={setStep}
            specialties={specialties}
            selectedSpecialty={selectedSpecialty}
            setSelectedSpecialty={setSelectedSpecialty}
            doctors={doctors}
            selectedDoctor={selectedDoctor}
            setSelectedDoctor={setSelectedDoctor}
            institutions={institutions}
            selectedInstitution={selectedInstitution}
            setSelectedInstitution={setSelectedInstitution}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            getNextValidDate={getNextValidDate}
            getAvailableDates={getAvailableDates}
            generateSlotsForDate={generateSlotsForDate}
            availableSlots={availableSlots}
            selectedSlot={selectedSlot}
            setSelectedSlot={setSelectedSlot}
            purpose={purpose}
            setPurpose={setPurpose}
            handleBooking={handleBooking}
            loading={loading}
            error={error}
            retry={retry}
          />
        </div>
      </Box>
    </DashboardLayout>
  );
};

export default BookAppointment;
