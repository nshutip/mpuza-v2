import React, { useEffect, useState, useContext } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import Button from '@mui/material/Button';
import PeopleIcon from '@mui/icons-material/People';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import BusinessIcon from '@mui/icons-material/Business';
import AssessmentIcon from '@mui/icons-material/Assessment';
import Box from '@mui/material/Box';
import { NavLink } from 'react-router-dom';
import { 
  CircularProgress, 
  Alert, 
  Chip, 
  Typography, 
  Card, 
  CardContent, 
  Grid, 
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  TrendingUp as TrendingUpIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  LocationOn as LocationIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  MedicalServices as MedicalIcon
} from '@mui/icons-material';

import styles from '../../styles/Dashboard.module.css';
import DashboardLayout from '../../layouts/Dashboard';
import { AuthContext } from "../../contexts/AuthContext";

export default function InstitutionAdminDashboard() {
  const { auth } = useContext(AuthContext);
  const currentUser = auth?.user || auth;
  
  // Debug: Log user information
  console.log('Current user:', currentUser);
  console.log('User role:', currentUser?.role);
  console.log('Auth context:', auth);
  const [institutionData, setInstitutionData] = useState({
    name: '',
    location: '',
    totalStaff: 0,
    totalDoctors: 0,
    totalPatients: 0,
    totalAppointments: 0,
    todayAppointments: 0
  });
  const [recentStaff, setRecentStaff] = useState([]);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchInstitutionData();
  }, []);

  const fetchInstitutionData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Try to fetch institution admin data first
      try {
        const [dashboardRes, staffRes, appointmentsRes] = await Promise.all([
          axiosInstance.get('/institutions/admin/dashboard'),
          axiosInstance.get('/institutions/admin/recent-staff'),
          axiosInstance.get('/institutions/admin/recent-appointments')
        ]);

        setInstitutionData(dashboardRes.data || {});
        setRecentStaff(staffRes.data || []);
        setRecentAppointments(appointmentsRes.data || []);
      } catch (adminErr) {
        console.log('Institution admin endpoints not accessible, falling back to basic data');
        
        // Fallback: Use existing endpoints to derive institution data
        const [staffRes, appointmentsRes] = await Promise.all([
          axiosInstance.get('/institution-staff'),
          axiosInstance.get('/appointments')
        ]);

        const staff = staffRes.data || [];
        const appointments = appointmentsRes.data?.appointments || [];

        // Derive basic stats from available data
        const today = new Date().toISOString().split('T')[0];
        const todayAppointments = appointments.filter(apt => 
          apt.appointment_date === today
        );

        setInstitutionData({
          name: 'Your Institution',
          location: 'Location',
          totalStaff: staff.length,
          totalDoctors: staff.filter(s => s.role === 'doctor').length,
          totalPatients: appointments.length > 0 ? new Set(appointments.map(apt => apt.patient_id)).size : 0,
          totalAppointments: appointments.length,
          todayAppointments: todayAppointments.length
        });

        setRecentStaff(staff.slice(0, 3));
        setRecentAppointments(appointments.slice(0, 3));
      }
    } catch (err) {
      console.error('Error fetching institution data:', err);
      setError('Failed to load dashboard data. Please try again.');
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
      case 'confirmed':
        return '#2196f3';
      case 'pending':
        return '#ff9800';
      case 'completed':
        return '#4caf50';
      case 'cancelled':
        return '#f44336';
      default:
        return '#9e9e9e';
    }
  };

  const getStatusBackground = (status) => {
    switch (status) {
      case 'confirmed':
        return 'rgba(33, 150, 243, 0.1)';
      case 'pending':
        return 'rgba(255, 152, 0, 0.1)';
      case 'completed':
        return 'rgba(76, 175, 80, 0.1)';
      case 'cancelled':
        return 'rgba(244, 67, 54, 0.1)';
      default:
        return 'rgba(158, 158, 158, 0.1)';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    return timeString;
  };

  if (loading) {
    return (
      <DashboardLayout 
        title="Institution Administration"
        sidebarItems={[
          { label: 'Dashboard', path: '/institution-admin/dashboard' },
          { label: 'Staff Management', path: '/institution-admin/staff' },
          { label: 'Doctors', path: '/institution-admin/doctors' },
          { label: 'Services', path: '/institution-admin/services' },
          { label: 'Appointments', path: '/institution-admin/appointments' },
          { label: 'Patients', path: '/institution-admin/patients' },
          { label: 'Reports', path: '/institution-admin/reports' },
          { label: 'Settings', path: '/institution-admin/settings' },
        ]}
        userRole="institution_admin"
      >
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
          <CircularProgress />
        </Box>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout 
        title="Institution Administration"
        sidebarItems={[
          { label: 'Dashboard', path: '/institution-admin/dashboard' },
          { label: 'Staff Management', path: '/institution-admin/staff' },
          { label: 'Doctors', path: '/institution-admin/doctors' },
          { label: 'Services', path: '/institution-admin/services' },
          { label: 'Appointments', path: '/institution-admin/appointments' },
          { label: 'Patients', path: '/institution-admin/patients' },
          { label: 'Reports', path: '/institution-admin/reports' },
          { label: 'Settings', path: '/institution-admin/settings' },
        ]}
        userRole="institution_admin"
      >
        <Box sx={{ p: 3 }}>
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
          <Button variant="contained" onClick={fetchInstitutionData}>
            Retry
          </Button>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout 
      title="Institution Administration"
      sidebarItems={[
        { label: 'Dashboard', path: '/institution-admin/dashboard' },
        { label: 'Staff Management', path: '/institution-admin/staff' },
        { label: 'Doctors', path: '/institution-admin/doctors' },
        { label: 'Services', path: '/institution-admin/services' },
        { label: 'Appointments', path: '/institution-admin/appointments' },
        { label: 'Patients', path: '/institution-admin/patients' },
        { label: 'Reports', path: '/institution-admin/reports' },
        { label: 'Settings', path: '/institution-admin/settings' },
      ]}
      userRole="institution_admin"
    >
      <Box className={styles.dashboard}>
        {/* Enhanced Welcome Banner */}
        <div id={styles.welcomeBanner}>
          <div className='text-white'>
            <h3>Institution Administration</h3>
            <br/>
            <h4>Welcome, {currentUser?.first_name || currentUser?.firstName} {currentUser?.last_name || currentUser?.lastName}</h4>
            <br/>
            <div className={styles.horizontalLine}></div>
            Manage your healthcare institution efficiently. Monitor staff, services, and patient care 
            <br/>
            to ensure the highest quality healthcare delivery.
          </div>
        </div>

        {/* Enhanced Institution Info */}
        <Card sx={{ 
          mb: 4, 
          borderRadius: 3, 
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          background: 'linear-gradient(135deg, #f8f9ff 0%, #e8f0fe 100%)',
          border: '2px solid #e3f2fd'
        }}>
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <BusinessIcon sx={{ color: '#4caf50', mr: 2, fontSize: '2rem' }} />
              <Box>
                <Typography variant="h5" sx={{ fontWeight: '700', color: '#2c3e50', mb: 1 }}>
                  {institutionData.name || 'Your Institution'}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <LocationIcon sx={{ color: '#666', mr: 1, fontSize: '1rem' }} />
                  <Typography variant="body1" color="textSecondary">
                    {institutionData.location || 'Location'}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Enhanced Quick Access Tiles */}
        <div className={styles.quickAccessGrid}>
          <DashboardTile 
            title="Staff Management" 
            icon={<PeopleIcon />} 
            link="/institution-admin/staff"
            description="Manage institution staff and roles"
          />
          <DashboardTile 
            title="Doctors" 
            icon={<LocalHospitalIcon />} 
            link="/institution-admin/doctors"
            description="Register and manage doctors"
          />
          <DashboardTile 
            title="Services" 
            icon={<MedicalIcon />} 
            link="/institution-admin/services"
            description="Manage healthcare services"
          />
          <DashboardTile 
            title="Appointments" 
            icon={<ScheduleIcon />} 
            link="/institution-admin/appointments"
            description="Monitor appointment schedules"
          />
          <DashboardTile 
            title="Patients" 
            icon={<PeopleIcon />} 
            link="/institution-admin/patients"
            description="View patient information"
          />
          <DashboardTile 
            title="Reports" 
            icon={<AssessmentIcon />} 
            link="/institution-admin/reports"
            description="Generate institution reports"
          />
        </div>

        {/* Enhanced Institution Statistics */}
        <div className={styles.statsSection}>
          <Typography variant="h5" sx={{ 
            color: '#2c3e50', 
            fontWeight: '700', 
            mb: 3,
            display: 'flex',
            alignItems: 'center'
          }}>
            <TrendingUpIcon sx={{ mr: 1, color: '#4caf50' }} />
            Institution Overview
          </Typography>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)' }}>
                <PeopleIcon sx={{ color: 'white', fontSize: '2rem' }} />
              </div>
              <div className={styles.statContent}>
                <h4>Total Staff</h4>
                <p className={styles.statNumber}>{institutionData.totalStaff || 0}</p>
                <p className={styles.statLabel}>Employees</p>
              </div>
            </div>
            
            <div className={styles.statCard}>
              <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)' }}>
                <LocalHospitalIcon sx={{ color: 'white', fontSize: '2rem' }} />
              </div>
              <div className={styles.statContent}>
                <h4>Doctors</h4>
                <p className={styles.statNumber}>{institutionData.totalDoctors || 0}</p>
                <p className={styles.statLabel}>Medical professionals</p>
              </div>
            </div>
            
            <div className={styles.statCard}>
              <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)' }}>
                <PeopleIcon sx={{ color: 'white', fontSize: '2rem' }} />
              </div>
              <div className={styles.statContent}>
                <h4>Patients</h4>
                <p className={styles.statNumber}>{institutionData.totalPatients || 0}</p>
                <p className={styles.statLabel}>Registered patients</p>
              </div>
            </div>
            
            <div className={styles.statCard}>
              <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%)' }}>
                <ScheduleIcon sx={{ color: 'white', fontSize: '2rem' }} />
              </div>
              <div className={styles.statContent}>
                <h4>Appointments</h4>
                <p className={styles.statNumber}>{institutionData.totalAppointments || 0}</p>
                <p className={styles.statLabel}>Total bookings</p>
              </div>
            </div>
            
            <div className={styles.statCard}>
              <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)' }}>
                <CalendarIcon sx={{ color: 'white', fontSize: '2rem' }} />
              </div>
              <div className={styles.statContent}>
                <h4>Today</h4>
                <p className={styles.statNumber}>{institutionData.todayAppointments || 0}</p>
                <p className={styles.statLabel}>Today's appointments</p>
              </div>
            </div>
            
            <div className={styles.statCard}>
              <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #607d8b 0%, #455a64 100%)' }}>
                <MedicalIcon sx={{ color: 'white', fontSize: '2rem' }} />
              </div>
              <div className={styles.statContent}>
                <h4>Services</h4>
                <p className={styles.statNumber}>-</p>
                <p className={styles.statLabel}>Available services</p>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Dashboard Cards Section */}
        <div className={styles.dashboardCards}>
          {/* Enhanced Recent Staff Card */}
          <div className={styles.dashboardCard}>
            <div className={styles.cardHeader}>
              <Typography variant="h6" sx={{ color: '#2c3e50', fontWeight: '700' }}>
                Recent Staff Members
              </Typography>
              <Chip 
                label={`${recentStaff.length} staff`}
                size="small"
                sx={{ 
                  background: 'rgba(76, 175, 80, 0.1)',
                  color: '#4caf50',
                  fontWeight: '600'
                }}
              />
            </div>
            <div className={styles.cardContent}>
              {recentStaff.length > 0 ? (
                <List dense>
                  {recentStaff.slice(0, 3).map((staff, index) => (
                    <React.Fragment key={index}>
                      <ListItem sx={{ 
                        p: 2, 
                        mb: 1, 
                        border: '1px solid #e0e0e0',
                        borderRadius: 2,
                        background: 'rgba(76, 175, 80, 0.02)'
                      }}>
                        <ListItemAvatar>
                          <Avatar
                            sx={{
                              width: 45,
                              height: 45,
                              background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                              fontSize: '1.2rem'
                            }}
                          >
                            {(staff.user?.first_name?.charAt(0) || staff.user?.firstName?.charAt(0))}
                            {(staff.user?.last_name?.charAt(0) || staff.user?.lastName?.charAt(0))}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography variant="subtitle2" sx={{ fontWeight: '600', color: '#2c3e50' }}>
                              {(staff.user?.first_name || staff.user?.firstName)} {(staff.user?.last_name || staff.user?.lastName)}
                            </Typography>
                          }
                          secondary={
                            <Box>
                              <Chip 
                                label={(staff.role?.replace('_', ' ') || 'Staff')} 
                                size="small" 
                                sx={{
                                  background: staff.role === 'institution_admin' ? '#4caf50' : '#2196f3',
                                  color: 'white',
                                  fontWeight: '600',
                                  mb: 1
                                }}
                              />
                              <Typography variant="caption" display="block" color="textSecondary">
                                Joined: {new Date(staff.created_at || staff.createdAt).toLocaleDateString()}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < Math.min(recentStaff.length - 1, 2) && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              ) : (
                <div className={styles.emptyState}>
                  <PeopleIcon sx={{ fontSize: '3rem', color: '#ccc', mb: 2 }} />
                  <Typography variant="body2" color="textSecondary">
                    No staff members yet
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    Add staff to get started
                  </Typography>
                </div>
              )}
              <Button
                variant="outlined"
                color="primary"
                component={NavLink}
                to="/institution-admin/staff"
                className={styles.viewAllButton}
                fullWidth
                sx={{
                  mt: 2,
                  borderColor: '#4caf50',
                  color: '#4caf50',
                  '&:hover': {
                    borderColor: '#388e3c',
                    backgroundColor: 'rgba(76, 175, 80, 0.1)'
                  }
                }}
              >
                Manage All Staff
              </Button>
            </div>
          </div>

          {/* Enhanced Recent Appointments Card */}
          <div className={styles.dashboardCard}>
            <div className={styles.cardHeader}>
              <Typography variant="h6" sx={{ color: '#2c3e50', fontWeight: '700' }}>
                Recent Appointments
              </Typography>
              <Chip 
                label={`${recentAppointments.length} appointments`}
                size="small"
                sx={{ 
                  background: 'rgba(33, 150, 243, 0.1)',
                  color: '#2196f3',
                  fontWeight: '600'
                }}
              />
            </div>
            <div className={styles.cardContent}>
              {recentAppointments.length > 0 ? (
                <List dense>
                  {recentAppointments.slice(0, 3).map((appointment, index) => (
                    <React.Fragment key={index}>
                      <ListItem sx={{ 
                        p: 2, 
                        mb: 1, 
                        border: '1px solid #e0e0e0',
                        borderRadius: 2,
                        background: 'rgba(33, 150, 243, 0.02)'
                      }}>
                        <ListItemAvatar>
                          <Avatar
                            sx={{
                              width: 45,
                              height: 45,
                              background: getStatusBackground(appointment.status || 'pending'),
                              color: getStatusColor(appointment.status || 'pending'),
                              fontSize: '1.2rem'
                            }}
                          >
                            <CalendarIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography variant="subtitle2" sx={{ fontWeight: '600', color: '#2c3e50' }}>
                              {formatDate(appointment.appointment_date || appointment.appointmentDate)}
                            </Typography>
                          }
                          secondary={
                            <Box>
                              <Typography variant="body2" sx={{ mb: 0.5 }}>
                                <strong>Patient:</strong> {(appointment.Patient?.user?.first_name || appointment.patientId?.userId?.firstName)} {(appointment.Patient?.user?.last_name || appointment.patientId?.userId?.lastName)}
                              </Typography>
                              <Typography variant="body2" sx={{ mb: 0.5 }}>
                                <strong>Doctor:</strong> Dr. {(appointment.Doctor?.user?.first_name || appointment.doctorId?.userId?.firstName)} {(appointment.Doctor?.user?.last_name || appointment.doctorId?.userId?.lastName)}
                              </Typography>
                              <Typography variant="body2" sx={{ mb: 1 }}>
                                <strong>Time:</strong> {formatTime(appointment.appointment_time || appointment.appointmentTime)}
                              </Typography>
                              <Chip 
                                label={appointment.status || 'pending'} 
                                size="small" 
                                sx={{
                                  background: getStatusColor(appointment.status || 'pending'),
                                  color: 'white',
                                  fontWeight: '600'
                                }}
                              />
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < Math.min(recentAppointments.length - 1, 2) && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              ) : (
                <div className={styles.emptyState}>
                  <ScheduleIcon sx={{ fontSize: '3rem', color: '#ccc', mb: 2 }} />
                  <Typography variant="body2" color="textSecondary">
                    No recent appointments
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    Appointments will appear here
                  </Typography>
                </div>
              )}
              <Button
                variant="outlined"
                color="primary"
                component={NavLink}
                to="/institution-admin/appointments"
                className={styles.viewAllButton}
                fullWidth
                sx={{
                  mt: 2,
                  borderColor: '#2196f3',
                  color: '#2196f3',
                  '&:hover': {
                    borderColor: '#1976d2',
                    backgroundColor: 'rgba(33, 150, 243, 0.1)'
                  }
                }}
              >
                View All Appointments
              </Button>
            </div>
          </div>
        </div>

        {/* Enhanced Quick Actions Section */}
        <div className={styles.quickActionsSection}>
          <Typography variant="h5" sx={{ 
            color: '#2c3e50', 
            fontWeight: '700', 
            mb: 3,
            display: 'flex',
            alignItems: 'center'
          }}>
            <AddIcon sx={{ mr: 1, color: '#4caf50' }} />
            Quick Actions
          </Typography>
          <div className={styles.actionsGrid}>
            <Button
              variant="contained"
              color="primary"
              component={NavLink}
              to="/institution-admin/staff"
              className={styles.actionButton}
              startIcon={<PeopleIcon />}
              sx={{
                background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #388e3c 0%, #2e7d32 100%)'
                }
              }}
            >
              Add Staff Member
            </Button>
            <Button
              variant="contained"
              color="primary"
              component={NavLink}
              to="/institution-admin/doctors"
              className={styles.actionButton}
              startIcon={<LocalHospitalIcon />}
              sx={{
                background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)'
                }
              }}
            >
              Register Doctor
            </Button>
            <Button
              variant="contained"
              color="primary"
              component={NavLink}
              to="/institution-admin/services"
              className={styles.actionButton}
              startIcon={<MedicalIcon />}
              sx={{
                background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #f57c00 0%, #ef6c00 100%)'
                }
              }}
            >
              Add Service
            </Button>
            <Button
              variant="outlined"
              color="primary"
              component={NavLink}
              to="/institution-admin/reports"
              className={styles.actionButton}
              startIcon={<AssessmentIcon />}
              sx={{
                borderColor: '#9c27b0',
                color: '#9c27b0',
                '&:hover': {
                  borderColor: '#7b1fa2',
                  backgroundColor: 'rgba(156, 39, 176, 0.1)'
                }
              }}
            >
              Generate Report
            </Button>
          </div>
        </div>
      </Box>
    </DashboardLayout>
  );
}
