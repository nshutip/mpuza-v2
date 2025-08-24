// src/layouts/DashboardLayout.jsx
import React, { useState, useContext } from 'react';
import { Box, CssBaseline } from '@mui/material';
import Header from '../components/shared/Header';
import Sidebar from '../components/shared/Sidebar';
import { AuthContext } from '../contexts/AuthContext';

const DashboardLayout = ({ children, title = 'Dashboard', sidebarItems = [], userRole = null }) => {
  const [open, setOpen] = useState(false);
  const { getUserRole, logout } = useContext(AuthContext);

  const handleDrawerOpen = () => setOpen(true);
  const handleDrawerClose = () => setOpen(false);

  // Get current user role - handle institution staff roles properly
  const currentUserRole = userRole || getUserRole();

  // Default sidebar items based on role if none provided
  const getDefaultSidebarItems = () => {
    switch (currentUserRole) {
      case 'patient':
        return [
          { label: 'Dashboard', path: '/patient/dashboard' },
          { label: 'Book Appointment', path: '/patient/book' },
          { label: 'My Appointments', path: '/patient/appointments' },
          { label: 'Self-Diagnosis', path: '/patient/diagnosis' },
          { label: 'Medical Records', path: '/patient/records' },
          { label: 'Profile', path: '/patient/profile' },
        ];
      case 'doctor':
        return [
          { label: 'Dashboard', path: '/doctor/dashboard' },
          { label: 'Appointments', path: '/doctor/appointments' },
          { label: 'Patients', path: '/doctor/patients' },
          { label: 'Schedule', path: '/doctor/schedule' },
          { label: 'Medical Records', path: '/doctor/medical-records' },
          { label: 'Profile', path: '/doctor/profile' },
        ];
      case 'platform_admin':
        return [
          { label: 'Dashboard', path: '/platform-admin/dashboard' },
          { label: 'Users', path: '/platform-admin/users' },
          { label: 'Institutions', path: '/platform-admin/institutions' },
          { label: 'Doctors', path: '/platform-admin/doctors' },
          { label: 'Services', path: '/platform-admin/services' },
          { label: 'Analytics', path: '/platform-admin/analytics' },
          { label: 'Settings', path: '/platform-admin/settings' },
        ];
      case 'institution_admin':
        return [
          { label: 'Dashboard', path: '/institution-admin/dashboard' },
          { label: 'Staff Management', path: '/institution-admin/staff' },
          { label: 'Doctors', path: '/institution-admin/doctors' },
          { label: 'Services', path: '/institution-admin/services' },
          { label: 'Appointments', path: '/institution-admin/appointments' },
          { label: 'Patients', path: '/institution-admin/patients' },
          { label: 'Reports', path: '/institution-admin/reports' },
          { label: 'Settings', path: '/institution-admin/settings' },
        ];
      case 'institution_manager':
        return [
          { label: 'Dashboard', path: '/institution-manager/dashboard' },
          { label: 'Schedule Management', path: '/institution-manager/schedule' },
          { label: 'Appointments', path: '/institution-manager/appointments' },
          { label: 'Patient Flow', path: '/institution-manager/patients' },
          { label: 'Resource Management', path: '/institution-manager/resources' },
          { label: 'Reports', path: '/institution-manager/reports' },
          { label: 'Profile', path: '/institution-manager/profile' },
        ];
      default:
        return [];
    }
  };

  // Use provided sidebar items or default ones
  const finalSidebarItems = sidebarItems.length > 0 ? sidebarItems : getDefaultSidebarItems();

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <Header 
        open={open} 
        handleDrawerOpen={handleDrawerOpen} 
        headerTitle={title}
        userRole={currentUserRole}
        onLogout={logout}
      />
      <Sidebar 
        open={open} 
        handleDrawerClose={handleDrawerClose} 
        handleDrawerOpen={handleDrawerOpen}
        items={finalSidebarItems}
        role={currentUserRole}
      />
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        {children}
      </Box>
    </Box>
  );
};

export default DashboardLayout;
  