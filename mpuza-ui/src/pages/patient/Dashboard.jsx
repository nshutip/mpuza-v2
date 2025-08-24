import React, { useEffect, useState, useContext } from 'react';
import Button from '@mui/material/Button';
import BookOnlineIcon from '@mui/icons-material/BookOnline';
import Box from '@mui/material/Box';
import { NavLink } from 'react-router-dom';

import styles from '../../styles/Dashboard.module.css';
import DashboardLayout from '../../layouts/Dashboard';
import { AuthContext } from "../../contexts/AuthContext";

import FindInstitutions from './FindInstitutions';
import axiosInstance from '../../utils/axiosInstance';

export default function PatientDashboard() {
  const { auth } = useContext(AuthContext);
  const currentUser = auth?.user || auth;
  const [firstAppointmentInFuture, setFirstAppointmentInFuture] = useState({});
  const [loading, setLoading] = useState(true);

  // Helper function to format appointment date parts
  const getAppDateParts = (dateString) => {
    if (!dateString) return {};
    
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const year = date.getFullYear();
    
    return { day, month, year };
  };

  // Fetch upcoming appointments and prescriptions
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch upcoming appointments
        const appointmentsResponse = await axiosInstance.get('/appointments');
        const appointments = appointmentsResponse.data.appointments || [];
        
        // Find the first upcoming appointment
        const upcomingAppointments = appointments.filter(apt => 
          apt.status === 'pending' || apt.status === 'confirmed'
        ).sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));
        
        if (upcomingAppointments.length > 0) {
          setFirstAppointmentInFuture(upcomingAppointments[0]);
        }
        
        // For now, set empty prescriptions array (can be enhanced later)
        
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const DashboardTile = ({ title, icon, link }) => (
    <NavLink to={link} className={styles.dashboardTile}>
      <div className={styles.tileIcon}>{icon}</div>
      <div className={styles.tileTitle}>{title}</div>
    </NavLink>
  );

  return (
    <DashboardLayout 
    title="Patient" 
    sidebarItems={[
      { label: 'Dashboard', path: '/patient/dashboard' },
      { label: 'Book Appointment', path: '/patient/book' },
      { label: 'My Appointments', path: '/patient/appointments' },
      { label: 'Self-Diagnosis', path: '/patient/diagnosis' },
      { label: 'Medical Records', path: '/patient/records' },
      { label: 'Profile', path: '/patient/profile' },
    ]}
    userRole="patient"
    >
      <Box className={styles.dashboard}>
        {/* Welcome Banner */}
        <div id={styles.welcomeBanner}>
          <div className='text-white'>
            <h3>Welcome!</h3>
            <br/>
            <h4>{currentUser.firstName} {currentUser.lastName}</h4>
            <br/>
            <div className={styles.horizontalLine}></div>
            At Mpuza, we believe that every patient deserves the highest quality care possible. 
            <br/>
            Our commitment to excellence in healthcare is matched only by our compassion for those we serve.
          </div>
        </div>


        {/* Quick Access Tiles */}
        <div className={styles.quickAccessGrid}>
          <DashboardTile title="Book Appointment" icon="📅" link="/patient/book" />
          <DashboardTile title="My Appointments" icon="📋" link="/patient/appointments" />
          <DashboardTile title="My Prescriptions" icon="💊" link="/patient/prescriptions" />
          <DashboardTile title="Medical History" icon="📊" link="/patient/history" />
          <DashboardTile title="Find Doctors" icon="🧑‍⚕️" link="/patient/doctors" />
          <DashboardTile title="Find Institutions" icon="🏥" link="/patient/institutions" />
          <DashboardTile title="Self-Diagnosis" icon="🩺" link="/patient/diagnosis" />
          <DashboardTile title="Profile Settings" icon="👤" link="/patient/profile" />
        </div>

        {/* Dashboard Cards Section */}
        <div className={styles.dashboardCards}>
          {/* Appointment Card */}
          <div className={styles.dashboardCard}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Upcoming Appointment</h3>
            </div>
            <div className={styles.cardContent}>
              {loading ? (
                <div className={styles.emptyState}>
                  <p className={styles.emptyStateText}>Loading appointments...</p>
                </div>
              ) : firstAppointmentInFuture.appointment_date ? (
                <div className={styles.appointmentCard}>
                  <div className={styles.appointmentDate}>
                    {Object.entries(getAppDateParts(firstAppointmentInFuture.appointment_date)).map(([k, v]) => (
                      <span key={k} className={k === 'day' ? styles.dateDay : styles.dateInfo}>
                        {v}
                      </span>
                    ))}
                  </div>
                  <div className={styles.appointmentDetails}>
                    <p><strong>Doctor:</strong> Dr. {firstAppointmentInFuture.Doctor?.user?.first_name} {firstAppointmentInFuture.Doctor?.user?.last_name}</p>
                    <p><strong>Institution:</strong> {firstAppointmentInFuture.Institution?.name}</p>
                    <p><strong>Time:</strong> {firstAppointmentInFuture.appointment_time}</p>
                    <p><strong>Status:</strong> {firstAppointmentInFuture.status}</p>
                  </div>
                </div>
              ) : (
                <div className={styles.emptyState}>
                  <p className={styles.emptyStateText}>You have no upcoming appointments</p>
                  <p className={styles.emptyStateSubtext}>Would you like to book a new appointment?</p>
                  <Button
                    variant="contained"
                    color="success"
                    className={styles.bookButton}
                    startIcon={<BookOnlineIcon />}
                    component={NavLink}
                    to="/patient/book"
                  >
                    Book Now
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* History Card */}
          <div className={styles.dashboardCard}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Recent Medical History</h3>
            </div>
            <div className={styles.cardContent}>
              <div className={styles.emptyState}>
                <p className={styles.emptyStateText}>No medical history yet</p>
                <p className={styles.emptyStateSubtext}>Book an appointment to get started!</p>
                <Button
                  variant="contained"
                  color="primary"
                  className={styles.bookButton}
                  startIcon={<BookOnlineIcon />}
                  component={NavLink}
                  to="/patient/book"
                >
                  Book Appointment
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Nearby Institutions Section */}
        <div className={styles.institutionsSection}>
          <FindInstitutions />
        </div>
      </Box>
    </DashboardLayout>
  );
}


