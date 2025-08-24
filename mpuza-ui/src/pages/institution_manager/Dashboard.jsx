import React, { useEffect, useState, useContext } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import Button from '@mui/material/Button';
import ScheduleIcon from '@mui/icons-material/Schedule';
import PeopleIcon from '@mui/icons-material/People';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import AssessmentIcon from '@mui/icons-material/Assessment';
import Box from '@mui/material/Box';
import { NavLink } from 'react-router-dom';

import styles from '../../styles/Dashboard.module.css';
import DashboardLayout from '../../layouts/Dashboard';
import { AuthContext } from "../../contexts/AuthContext";

export default function InstitutionManagerDashboard() {
  const { auth } = useContext(AuthContext);
  const currentUser = auth?.user || auth;
  const [operationalData, setOperationalData] = useState({
    todayAppointments: 0,
    pendingAppointments: 0,
    availableDoctors: 0,
    totalResources: 0,
    occupancyRate: 0
  });
  const [todaySchedule, setTodaySchedule] = useState([]);
  const [resourceStatus, setResourceStatus] = useState([]);

  useEffect(() => {
    fetchOperationalData();
  }, []);

  const fetchOperationalData = async () => {
    try {
      // Fetch operational data
      const operationalRes = await axiosInstance.get('/institution/manager/operational-data');
      setOperationalData(operationalRes.data || {});

      // Fetch today's schedule
      const scheduleRes = await axiosInstance.get('/institution/manager/today-schedule');
      setTodaySchedule(scheduleRes.data || []);

      // Fetch resource status
      const resourcesRes = await axiosInstance.get('/institution/manager/resource-status');
      setResourceStatus(resourcesRes.data || []);
    } catch (err) {
      console.error('Error fetching operational data:', err);
    }
  };

  const DashboardTile = ({ title, icon, link, color = 'primary' }) => (
    <NavLink to={link} className={styles.dashboardTile}>
      <div className={styles.tileIcon}>{icon}</div>
      <div className={styles.tileTitle}>{title}</div>
    </NavLink>
  );

  return (
    <DashboardLayout 
      title="Institution Management"
      sidebarItems={[
        { label: 'Dashboard', path: '/institution-manager/dashboard' },
        { label: 'Schedule Management', path: '/institution-manager/schedule' },
        { label: 'Appointments', path: '/institution-manager/appointments' },
        { label: 'Patient Flow', path: '/institution-manager/patients' },
        { label: 'Resource Management', path: '/institution-manager/resources' },
        { label: 'Reports', path: '/institution-manager/reports' },
        { label: 'Profile', path: '/institution-manager/profile' },
      ]}
      userRole="institution_manager"
    >
      <Box className={styles.dashboard}>
        {/* Welcome Banner */}
        <div className={styles.welcomeBanner}>
          <div className={styles.welcomeContent}>
            <h3 className={styles.welcomeTitle}>Institution Management</h3>
            <h4 className={styles.welcomeName}>Welcome, {currentUser.firstName} {currentUser.lastName}</h4>
            <div className={styles.welcomeDivider}></div>
            <p className={styles.welcomeMessage}>
              Optimize your healthcare institution's operations. Manage schedules, coordinate resources, 
              and ensure smooth patient flow for exceptional care delivery.
            </p>
          </div>
        </div>

        {/* Quick Access Tiles */}
        <div className={styles.quickAccessGrid}>
          <DashboardTile title="Schedule Management" icon={<ScheduleIcon />} link="/institution-manager/schedule" />
          <DashboardTile title="Appointments" icon="📅" link="/institution-manager/appointments" />
          <DashboardTile title="Patient Flow" icon={<PeopleIcon />} link="/institution-manager/patients" />
          <DashboardTile title="Resources" icon="🏥" link="/institution-manager/resources" />
          <DashboardTile title="Reports" icon={<AssessmentIcon />} link="/institution-manager/reports" />
          <DashboardTile title="Profile" icon="👤" link="/institution-manager/profile" />
        </div>

        {/* Operational Statistics */}
        <div className={styles.statsSection}>
          <h3 className={styles.sectionTitle}>Today's Operations</h3>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <h4>Today's Appointments</h4>
              <p className={styles.statNumber}>{operationalData.todayAppointments}</p>
              <p className={styles.statLabel}>Scheduled</p>
            </div>
            <div className={styles.statCard}>
              <h4>Pending</h4>
              <p className={styles.statNumber}>{operationalData.pendingAppointments}</p>
              <p className={styles.statLabel}>Awaiting confirmation</p>
            </div>
            <div className={styles.statCard}>
              <h4>Available Doctors</h4>
              <p className={styles.statNumber}>{operationalData.availableDoctors}</p>
              <p className={styles.statLabel}>On duty today</p>
            </div>
            <div className={styles.statCard}>
              <h4>Resources</h4>
              <p className={styles.statNumber}>{operationalData.totalResources}</p>
              <p className={styles.statLabel}>Available</p>
            </div>
            <div className={styles.statCard}>
              <h4>Occupancy Rate</h4>
              <p className={styles.statNumber}>{operationalData.occupancyRate}%</p>
              <p className={styles.statLabel}>Facility utilization</p>
            </div>
            <div className={styles.statCard}>
              <h4>Efficiency</h4>
              <p className={styles.statNumber}>-</p>
              <p className={styles.statLabel}>Performance metric</p>
            </div>
          </div>
        </div>

        {/* Dashboard Cards Section */}
        <div className={styles.dashboardCards}>
          {/* Today's Schedule Card */}
          <div className={styles.dashboardCard}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Today's Schedule</h3>
            </div>
            <div className={styles.cardContent}>
              {todaySchedule.length > 0 ? (
                <div className={styles.scheduleList}>
                  {todaySchedule.slice(0, 5).map((schedule, index) => (
                    <div key={index} className={styles.scheduleItem}>
                      <div className={styles.scheduleTime}>
                        {schedule.startTime} - {schedule.endTime}
                      </div>
                      <div className={styles.scheduleDetails}>
                        <p><strong>Doctor:</strong> Dr. {schedule.doctorId?.userId?.firstName} {schedule.doctorId?.userId?.lastName}</p>
                        <p><strong>Service:</strong> {schedule.serviceId?.name}</p>
                        <p><strong>Room:</strong> {schedule.roomId || 'TBD'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.emptyState}>
                  <p className={styles.emptyStateText}>No scheduled activities today</p>
                  <p className={styles.emptyStateSubtext}>Schedule will appear here</p>
                </div>
              )}
              <Button
                variant="outlined"
                color="primary"
                component={NavLink}
                to="/institution-manager/schedule"
                className={styles.viewAllButton}
                fullWidth
              >
                Manage Schedule
              </Button>
            </div>
          </div>

          {/* Resource Status Card */}
          <div className={styles.dashboardCard}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Resource Status</h3>
            </div>
            <div className={styles.cardContent}>
              {resourceStatus.length > 0 ? (
                <div className={styles.resourceList}>
                  {resourceStatus.slice(0, 4).map((resource, index) => (
                    <div key={index} className={styles.resourceItem}>
                      <div className={styles.resourceIcon}>
                        {resource.type === 'room' && '🏠'}
                        {resource.type === 'equipment' && '🔬'}
                        {resource.type === 'vehicle' && '🚑'}
                        {resource.type === 'staff' && '👥'}
                      </div>
                      <div className={styles.resourceDetails}>
                        <p className={styles.resourceName}>{resource.name}</p>
                        <p className={styles.resourceStatus}>
                          <span className={`${styles.statusDot} ${styles[resource.status]}`}></span>
                          {resource.status}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.emptyState}>
                  <p className={styles.emptyStateText}>No resource data available</p>
                  <p className={styles.emptyStateSubtext}>Resource status will appear here</p>
                </div>
              )}
              <Button
                variant="outlined"
                color="primary"
                component={NavLink}
                to="/institution-manager/resources"
                className={styles.viewAllButton}
                fullWidth
              >
                Manage Resources
              </Button>
            </div>
          </div>
        </div>

        {/* Quick Actions Section */}
        <div className={styles.quickActionsSection}>
          <h3 className={styles.sectionTitle}>Quick Actions</h3>
          <div className={styles.actionsGrid}>
            <Button
              variant="contained"
              color="primary"
              component={NavLink}
              to="/institution-manager/schedule/new"
              className={styles.actionButton}
              startIcon={<ScheduleIcon />}
            >
              Create Schedule
            </Button>
            <Button
              variant="contained"
              color="primary"
              component={NavLink}
              to="/institution-manager/appointments/manage"
              className={styles.actionButton}
              startIcon={<PeopleIcon />}
            >
              Manage Appointments
            </Button>
            <Button
              variant="contained"
              color="primary"
              component={NavLink}
              to="/institution-manager/resources/allocate"
              className={styles.actionButton}
              startIcon={<LocalHospitalIcon />}
            >
              Allocate Resources
            </Button>
            <Button
              variant="outlined"
              color="primary"
              component={NavLink}
              to="/institution-manager/reports/operational"
              className={styles.actionButton}
              startIcon={<AssessmentIcon />}
            >
              Operational Report
            </Button>
          </div>
        </div>

        {/* Patient Flow Overview */}
        <div className={styles.patientFlowSection}>
          <h3 className={styles.sectionTitle}>Patient Flow Overview</h3>
          <div className={styles.flowGrid}>
            <div className={styles.flowCard}>
              <h4>Check-in</h4>
              <p className={styles.flowNumber}>-</p>
              <p className={styles.flowLabel}>Patients checked in</p>
            </div>
            <div className={styles.flowCard}>
              <h4>In Progress</h4>
              <p className={styles.flowNumber}>-</p>
              <p className={styles.flowLabel}>Currently being seen</p>
            </div>
            <div className={styles.flowCard}>
              <h4>Completed</h4>
              <p className={styles.flowNumber}>-</p>
              <p className={styles.flowLabel}>Appointments finished</p>
            </div>
            <div className={styles.flowCard}>
              <h4>Wait Time</h4>
              <p className={styles.flowNumber}>-</p>
              <p className={styles.flowLabel}>Average wait time</p>
            </div>
          </div>
        </div>
      </Box>
    </DashboardLayout>
  );
}
