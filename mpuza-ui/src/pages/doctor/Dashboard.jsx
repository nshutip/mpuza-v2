import React, { useEffect, useState, useContext } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import Button from '@mui/material/Button';
import PeopleIcon from '@mui/icons-material/People';
import ScheduleIcon from '@mui/icons-material/Schedule';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import AssessmentIcon from '@mui/icons-material/Assessment';
import PersonIcon from '@mui/icons-material/Person';
import Box from '@mui/material/Box';
import { NavLink } from 'react-router-dom';
import { Typography, Card, CardContent, Grid, Chip, Avatar, Divider } from '@mui/material';
import { 
  CheckCircle as CheckCircleIcon, 
  Cancel as CancelIcon,
  LocalHospital as HospitalIcon,
  Star as StarIcon
} from '@mui/icons-material';

import styles from '../../styles/Dashboard.module.css';
import DashboardLayout from '../../layouts/Dashboard';
import { AuthContext } from "../../contexts/AuthContext";

export default function DoctorDashboard() {
  const { auth } = useContext(AuthContext);
  const currentUser = auth?.user || auth;
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [recentPatients, setRecentPatients] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({
    todayAppointments: 0,
    totalPatients: 0,
    thisWeekAppointments: 0,
    completedAppointments: 0,
    pendingAppointments: 0,
    totalAppointments: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch appointments for the doctor
      const appointmentsRes = await axiosInstance.get('/appointments');
      const appointments = appointmentsRes.data.appointments || [];
      
      // Filter and process appointments
      const today = new Date();
      const weekFromNow = new Date();
      weekFromNow.setDate(today.getDate() + 7);
      
      const todayAppointments = appointments.filter(apt => 
        new Date(apt.appointment_date).toDateString() === today.toDateString()
      );
      
      const thisWeekAppointments = appointments.filter(apt => {
        const aptDate = new Date(apt.appointment_date);
        return aptDate >= today && aptDate <= weekFromNow;
      });
      
      const completedAppointments = appointments.filter(apt => apt.status === 'completed');
      const pendingAppointments = appointments.filter(apt => apt.status === 'pending');
      
      // Get unique patients
      const uniquePatients = [...new Set(appointments.map(apt => apt.patient_id))];
      
      setUpcomingAppointments(appointments.filter(apt => 
        apt.status === 'pending' || apt.status === 'confirmed'
      ).slice(0, 5));
      
      setRecentPatients(appointments
        .filter(apt => apt.status === 'completed')
        .slice(0, 3)
        .map(apt => ({
          id: apt.patient_id,
          name: `${apt.Patient?.user?.first_name || 'Unknown'} ${apt.Patient?.user?.last_name || 'Patient'}`,
          lastVisit: apt.appointment_date,
          service: apt.InstitutionService?.Service?.name || 'General Consultation'
        }))
      );
      
      setDashboardStats({
        todayAppointments: todayAppointments.length,
        totalPatients: uniquePatients.length,
        thisWeekAppointments: thisWeekAppointments.length,
        completedAppointments: completedAppointments.length,
        pendingAppointments: pendingAppointments.length,
        totalAppointments: appointments.length
      });
      
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const DashboardTile = ({ title, icon, link, color = 'primary', description }) => (
    <NavLink to={link} className={styles.dashboardTile}>
      <div className={styles.tileIcon} style={{ color: color === 'primary' ? '#4caf50' : color }}>
        {icon}
      </div>
      <div className={styles.tileTitle}>{title}</div>
      {description && <div className={styles.tileDescription}>{description}</div>}
    </NavLink>
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return '#ff9800';
      case 'confirmed':
        return '#2196f3';
      case 'completed':
        return '#4caf50';
      case 'cancelled':
        return '#f44336';
      default:
        return '#9e9e9e';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    return timeString;
  };

  if (loading) {
    return (
      <DashboardLayout title="Doctor Dashboard">
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography>Loading dashboard...</Typography>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout 
      title="Doctor Dashboard"
      sidebarItems={[
        { label: 'Dashboard', path: '/doctor/dashboard' },
        { label: 'Appointments', path: '/doctor/appointments' },
        { label: 'Patients', path: '/doctor/patients' },
        { label: 'Schedule', path: '/doctor/schedule' },
        { label: 'Medical Records', path: '/doctor/medical-records' },
        { label: 'Profile', path: '/doctor/profile' },
      ]}
      userRole="doctor"
    >
      <Box className={styles.dashboard}>
        {/* Welcome Banner */}
        <div id={styles.welcomeBanner}>
          <div className='text-white'>
            <h3>Welcome, Doctor!</h3>
            <br/>
            <h4>Dr. {currentUser.firstName} {currentUser.lastName}</h4>
            <br/>
            <div className={styles.horizontalLine}></div>
            At Mpuza, we believe that every patient deserves the highest quality care possible. 
            <br/>
            Your expertise and dedication make a difference in our healthcare community.
          </div>
        </div>

        {/* Quick Stats Section */}
        <div className={styles.statsSection}>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)' }}>
                <ScheduleIcon sx={{ color: 'white', fontSize: '2rem' }} />
              </div>
              <div className={styles.statContent}>
                <h4>Today's Appointments</h4>
                <p className={styles.statNumber}>{dashboardStats.todayAppointments}</p>
              </div>
            </div>
            
            <div className={styles.statCard}>
              <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)' }}>
                <PeopleIcon sx={{ color: 'white', fontSize: '2rem' }} />
              </div>
              <div className={styles.statContent}>
                <h4>Total Patients</h4>
                <p className={styles.statNumber}>{dashboardStats.totalPatients}</p>
              </div>
            </div>
            
            <div className={styles.statCard}>
              <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)' }}>
                <AssessmentIcon sx={{ color: 'white', fontSize: '2rem' }} />
              </div>
              <div className={styles.statContent}>
                <h4>This Week</h4>
                <p className={styles.statNumber}>{dashboardStats.thisWeekAppointments}</p>
              </div>
            </div>
            
            <div className={styles.statCard}>
              <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%)' }}>
                <CheckCircleIcon sx={{ color: 'white', fontSize: '2rem' }} />
              </div>
              <div className={styles.statContent}>
                <h4>Completed</h4>
                <p className={styles.statNumber}>{dashboardStats.completedAppointments}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Access Tiles */}
        <div className={styles.quickAccessGrid}>
          <DashboardTile 
            title="Manage Appointments" 
            icon={<ScheduleIcon />} 
            link="/doctor/appointments"
            description="View and manage all appointments"
          />
          <DashboardTile 
            title="Patient Records" 
            icon={<PeopleIcon />} 
            link="/doctor/patients"
            description="Access patient information and history"
          />
          <DashboardTile 
            title="My Schedule" 
            icon={<ScheduleIcon />} 
            link="/doctor/schedule"
            description="Manage your availability and schedule"
          />
          <DashboardTile 
            title="Medical Records" 
            icon={<MedicalServicesIcon />} 
            link="/doctor/medical-records"
            description="View and update medical records"
          />
          <DashboardTile 
            title="Profile Settings" 
            icon={<PersonIcon />} 
            link="/doctor/profile"
            description="Update your profile and preferences"
          />
          <DashboardTile 
            title="Analytics" 
            icon={<AssessmentIcon />} 
            link="/doctor/analytics"
            description="View performance metrics and reports"
          />
        </div>

        {/* Dashboard Cards Section */}
        <div className={styles.dashboardCards}>
          {/* Upcoming Appointments Card */}
          <div className={styles.dashboardCard}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Upcoming Appointments</h3>
              <Chip 
                label={`${dashboardStats.pendingAppointments} pending`}
                size="small"
                sx={{ 
                  background: 'rgba(255, 152, 0, 0.1)',
                  color: '#ff9800',
                  fontWeight: '600'
                }}
              />
            </div>
            <div className={styles.cardContent}>
              {upcomingAppointments.length > 0 ? (
                <div>
                  {upcomingAppointments.slice(0, 3).map((appointment, index) => (
                    <div key={appointment.id} className={styles.appointmentCard}>
                      <div className={styles.appointmentDate}>
                        <span className={styles.dateDay}>
                          {new Date(appointment.appointment_date).getDate()}
                        </span>
                        <span className={styles.dateInfo}>
                          {new Date(appointment.appointment_date).toLocaleDateString('en-US', { month: 'short' })}
                        </span>
                      </div>
                      <div className={styles.appointmentDetails}>
                        <p><strong>Patient:</strong> {appointment.Patient?.user?.first_name} {appointment.Patient?.user?.last_name}</p>
                        <p><strong>Time:</strong> {formatTime(appointment.appointment_time)}</p>
                        <p><strong>Institution:</strong> {appointment.Institution?.name}</p>
                        <Chip 
                          label={appointment.status}
                          size="small"
                          sx={{ 
                            background: getStatusColor(appointment.status),
                            color: 'white',
                            fontWeight: '600',
                            mt: 1
                          }}
                        />
                      </div>
                    </div>
                  ))}
                  {upcomingAppointments.length > 3 && (
                    <div style={{ textAlign: 'center', marginTop: '20px' }}>
                      <Typography variant="body2" color="textSecondary">
                        +{upcomingAppointments.length - 3} more appointments
                      </Typography>
                    </div>
                  )}
                  <Button
                    variant="contained"
                    color="success"
                    component={NavLink}
                    to="/doctor/appointments"
                    className={styles.viewAllButton}
                    sx={{ 
                      mt: 3,
                      background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #388e3c 0%, #2e7d32 100%)'
                      }
                    }}
                  >
                    View All Appointments
                  </Button>
                </div>
              ) : (
                <div className={styles.emptyState}>
                  <p className={styles.emptyStateText}>No upcoming appointments</p>
                  <p className={styles.emptyStateSubtext}>Your schedule is clear for now</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Patients Card */}
          <div className={styles.dashboardCard}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Recent Patients</h3>
              <Chip 
                label={`${dashboardStats.totalPatients} total`}
                size="small"
                sx={{ 
                  background: 'rgba(33, 150, 243, 0.1)',
                  color: '#2196f3',
                  fontWeight: '600'
                }}
              />
            </div>
            <div className={styles.cardContent}>
              {recentPatients.length > 0 ? (
                <div>
                  {recentPatients.map((patient, index) => (
                    <div key={patient.id} className={styles.historyCard}>
                      <div className={styles.patientInfo}>
                        <Avatar 
                          sx={{ 
                            width: 40, 
                            height: 40, 
                            background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                            mr: 2
                          }}
                        >
                          <PersonIcon />
                        </Avatar>
                        <div>
                          <Typography variant="subtitle1" sx={{ fontWeight: '600', color: '#2c3e50' }}>
                            {patient.name}
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            Last Visit: {formatDate(patient.lastVisit)}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            Service: {patient.service}
                          </Typography>
                        </div>
                      </div>
                    </div>
                  ))}
                  <Button
                    variant="outlined"
                    color="primary"
                    component={NavLink}
                    to="/doctor/patients"
                    className={styles.viewAllButton}
                    sx={{ 
                      mt: 3,
                      borderColor: '#4caf50',
                      color: '#4caf50',
                      '&:hover': {
                        borderColor: '#388e3c',
                        backgroundColor: 'rgba(76, 175, 80, 0.1)'
                      }
                    }}
                  >
                    View All Patients
                  </Button>
                </div>
              ) : (
                <div className={styles.emptyState}>
                  <p className={styles.emptyStateText}>No recent patients</p>
                  <p className={styles.emptyStateSubtext}>Start seeing patients to build your patient list</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </Box>
    </DashboardLayout>
  );
}


