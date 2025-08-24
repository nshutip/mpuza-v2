import React, { useEffect, useState, useContext } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import Button from '@mui/material/Button';
import PeopleIcon from '@mui/icons-material/People';
import BusinessIcon from '@mui/icons-material/Business';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import AssessmentIcon from '@mui/icons-material/Assessment';
import Box from '@mui/material/Box';
import { NavLink } from 'react-router-dom';

import styles from '../../styles/Dashboard.module.css';
import DashboardLayout from '../../layouts/Dashboard';
import { AuthContext } from "../../contexts/AuthContext";

export default function PlatformAdminDashboard() {
  const { auth } = useContext(AuthContext);
  const currentUser = auth?.user || auth;
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalInstitutions: 0,
    totalDoctors: 0,
    totalPatients: 0,
    totalAppointments: 0,
    activeAppointments: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [systemHealth, setSystemHealth] = useState({
    database: 'Checking...',
    api: 'Checking...',
    uptime: 'Checking...'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch platform statistics
      const [statsRes, activityRes, healthRes] = await Promise.all([
        axiosInstance.get('/platform-admins/dashboard/stats'),
        axiosInstance.get('/platform-admins/dashboard/recent-activity'),
        axiosInstance.get('/platform-admins/dashboard/system-health')
      ]);
      setStats(statsRes.data || {});

      // Fetch recent activity
      setRecentActivity(activityRes.data || []);

      // Fetch system health
      setSystemHealth(healthRes.data || {});

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      // Set default values on error
      setStats({
        totalUsers: 0,
        totalInstitutions: 0,
        totalDoctors: 0,
        totalPatients: 0,
        totalAppointments: 0,
        activeAppointments: 0
      });
      setRecentActivity([]);
      setSystemHealth({
        database: 'Error',
        api: 'Error',
        uptime: 'Error'
      });
    } finally {
      setLoading(false);
    }
  };

  const DashboardTile = ({ title, icon, link, color = 'primary' }) => (
    <NavLink to={link} className={styles.dashboardTile}>
      <div className={styles.tileIcon}>{icon}</div>
      <div className={styles.tileTitle}>{title}</div>
    </NavLink>
  );

  const getHealthColor = (status) => {
    if (status === 'Connected' || status === 'Operational' || status === '99.9%') return '#4caf50';
    if (status === 'Checking...') return '#ff9800';
    return '#f44336';
  };

  if (loading) {
    return (
      <DashboardLayout 
        title="Platform Administration"
        sidebarItems={[
          { label: 'Dashboard', path: '/platform-admin/dashboard' },
          { label: 'Users', path: '/platform-admin/users' },
          { label: 'Institutions', path: '/platform-admin/institutions' },
          { label: 'Doctors', path: '/platform-admin/doctors' },
          { label: 'Services', path: '/platform-admin/services' },
          { label: 'Analytics', path: '/platform-admin/analytics' },
          { label: 'Settings', path: '/platform-admin/settings' },
        ]}
        userRole="platform_admin"
      >
        <Box className={styles.dashboard}>
          <div className={styles.loadingState}>
            <p>Loading dashboard data...</p>
          </div>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout 
      title="Platform Administration"
      sidebarItems={[
        { label: 'Dashboard', path: '/platform-admin/dashboard' },
        { label: 'Users', path: '/platform-admin/users' },
        { label: 'Institutions', path: '/platform-admin/institutions' },
        { label: 'Services', path: '/platform-admin/services' },
        { label: 'Specialties', path: '/platform-admin/specialties' },
        { label: 'Analytics', path: '/platform-admin/analytics' },
        { label: 'Settings', path: '/platform-admin/settings' },
      ]}
      userRole="platform_admin"
    >
      <Box className={styles.dashboard}>
        {/* Welcome Banner */}
        <div className={styles.welcomeBanner}>
          <div className={styles.welcomeContent}>
            <h3 className={styles.welcomeTitle}>Platform Administration</h3>
            <h4 className={styles.welcomeName}>Welcome, {currentUser.firstName} {currentUser.lastName}</h4>
            <div className={styles.welcomeDivider}></div>
            <p className={styles.welcomeMessage}>
              Manage and monitor the entire Mpuza healthcare platform. 
              Ensure quality service delivery and system performance across all institutions.
            </p>
          </div>
        </div>

        {/* Quick Access Tiles */}
        <div className={styles.quickAccessGrid}>
          <DashboardTile title="User Management" icon={<PeopleIcon />} link="/platform-admin/users" />
          <DashboardTile title="Institutions" icon={<BusinessIcon />} link="/platform-admin/institutions" />
          <DashboardTile title="Doctors" icon={<LocalHospitalIcon />} link="/platform-admin/doctors" />
          <DashboardTile title="Services" icon="🩺" link="/platform-admin/services" />
          <DashboardTile title="Analytics" icon={<AssessmentIcon />} link="/platform-admin/analytics" />
          <DashboardTile title="System Settings" icon="⚙️" link="/platform-admin/settings" />
        </div>

        {/* Platform Statistics */}
        <div className={styles.statsSection}>
          <h3 className={styles.sectionTitle}>Platform Overview</h3>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <h4>Total Users</h4>
              <p className={styles.statNumber}>{stats.totalUsers}</p>
              <p className={styles.statLabel}>Registered users</p>
            </div>
            <div className={styles.statCard}>
              <h4>Institutions</h4>
              <p className={styles.statNumber}>{stats.totalInstitutions}</p>
              <p className={styles.statLabel}>Healthcare facilities</p>
            </div>
            <div className={styles.statCard}>
              <h4>Doctors</h4>
              <p className={styles.statNumber}>{stats.totalDoctors}</p>
              <p className={styles.statLabel}>Medical professionals</p>
            </div>
            <div className={styles.statCard}>
              <h4>Patients</h4>
              <p className={styles.statNumber}>{stats.totalPatients}</p>
              <p className={styles.statLabel}>Active patients</p>
            </div>
            <div className={styles.statCard}>
              <h4>Appointments</h4>
              <p className={styles.statNumber}>{stats.totalAppointments}</p>
              <p className={styles.statLabel}>Total bookings</p>
            </div>
            <div className={styles.statCard}>
              <h4>Active Today</h4>
              <p className={styles.statNumber}>{stats.activeAppointments}</p>
              <p className={styles.statLabel}>Today's appointments</p>
            </div>
          </div>
        </div>

        {/* Dashboard Cards Section */}
        <div className={styles.dashboardCards}>
          {/* Recent Activity Card */}
          <div className={styles.dashboardCard}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Recent Platform Activity</h3>
            </div>
            <div className={styles.cardContent}>
              {recentActivity.length > 0 ? (
                <div className={styles.activityList}>
                  {recentActivity.slice(0, 5).map((activity, index) => (
                    <div key={index} className={styles.activityItem}>
                      <div className={styles.activityIcon}>
                        {activity.type === 'user_registration' && '👤'}
                        {activity.type === 'institution_added' && '🏥'}
                        {activity.type === 'doctor_verified' && '👨‍⚕️'}
                        {activity.type === 'appointment_booked' && '📅'}
                      </div>
                      <div className={styles.activityDetails}>
                        <p className={styles.activityText}>{activity.description}</p>
                        <p className={styles.activityTime}>
                          {new Date(activity.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.emptyState}>
                  <p className={styles.emptyStateText}>No recent activity</p>
                  <p className={styles.emptyStateSubtext}>Platform activity will appear here</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className={styles.dashboardCard}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Quick Actions</h3>
            </div>
            <div className={styles.cardContent}>
              <div className={styles.quickActions}>
                <Button
                  variant="contained"
                  color="primary"
                  component={NavLink}
                  to="/platform-admin/users/new"
                  className={styles.actionButton}
                  fullWidth
                >
                  Add New User
                </Button>
                <Button
                  variant="outlined"
                  color="primary"
                  component={NavLink}
                  to="/platform-admin/institutions/new"
                  className={styles.actionButton}
                  fullWidth
                >
                  Register Institution
                </Button>
                <Button
                  variant="outlined"
                  color="primary"
                  component={NavLink}
                  to="/platform-admin/doctors/verify"
                  className={styles.actionButton}
                  fullWidth
                >
                  Verify Doctor
                </Button>
                <Button
                  variant="outlined"
                  color="primary"
                  component={NavLink}
                  to="/platform-admin/analytics"
                  className={styles.actionButton}
                  fullWidth
                >
                  View Reports
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* System Health Section */}
        <div className={styles.systemHealthSection}>
          <h3 className={styles.sectionTitle}>System Health</h3>
          <div className={styles.healthGrid}>
            <div className={styles.healthCard}>
              <h4>API Status</h4>
              <div className={styles.healthIndicator}>
                <span className={styles.healthDot} style={{ backgroundColor: getHealthColor(systemHealth.api) }}></span>
                <span>{systemHealth.api}</span>
              </div>
            </div>
            <div className={styles.healthCard}>
              <h4>Database</h4>
              <div className={styles.healthIndicator}>
                <span className={styles.healthDot} style={{ backgroundColor: getHealthColor(systemHealth.database) }}></span>
                <span>{systemHealth.database}</span>
              </div>
            </div>
            <div className={styles.healthCard}>
              <h4>Uptime</h4>
              <div className={styles.healthIndicator}>
                <span className={styles.healthDot} style={{ backgroundColor: getHealthColor(systemHealth.uptime) }}></span>
                <span>{systemHealth.uptime}</span>
              </div>
            </div>
          </div>
        </div>
      </Box>
    </DashboardLayout>
  );
}
