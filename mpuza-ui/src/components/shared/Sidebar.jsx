// src/components/common/Sidebar.jsx
import React, { useContext } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Drawer as MuiDrawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Divider,
  Box,
  Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import AccessibleForwardIcon from '@mui/icons-material/AccessibleForward';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import VaccinesIcon from '@mui/icons-material/Vaccines';
import ReceiptIcon from '@mui/icons-material/Receipt';
import GroupIcon from '@mui/icons-material/Group';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import AccountBoxIcon from '@mui/icons-material/AccountBox';
import BusinessIcon from '@mui/icons-material/Business';
import AssessmentIcon from '@mui/icons-material/Assessment';
import ScheduleIcon from '@mui/icons-material/Schedule';
import PeopleIcon from '@mui/icons-material/People';
import SettingsIcon from '@mui/icons-material/Settings';
import AnalyticsIcon from '@mui/icons-material/Analytics';

import { AuthContext } from '../../contexts/AuthContext';

const drawerWidth = 240;

const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
});

const closedMixin = (theme) => ({
  width: 0,
  overflowX: 'hidden',
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  [theme.breakpoints.up('sm')]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
});

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
}));

const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ theme, open }) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: 'nowrap',
  boxSizing: 'border-box',
  ...(open && {
    ...openedMixin(theme),
    '& .MuiDrawer-paper': openedMixin(theme),
  }),
  ...(!open && {
    ...closedMixin(theme),
    '& .MuiDrawer-paper': closedMixin(theme),
  }),
}));

// Icon mapping for menu items
const getIconForLabel = (label) => {
  const iconMap = {
    'Dashboard': <DashboardOutlinedIcon />,
    'Book Appointment': <CalendarTodayOutlinedIcon />,
    'My Appointments': <CalendarTodayOutlinedIcon />,
    'Appointments': <CalendarTodayOutlinedIcon />,
    'Self-Diagnosis': <VaccinesIcon />,
    'Medical Records': <ReceiptIcon />,
    'Profile': <AccountBoxIcon />,
    'Profile Settings': <AccountBoxIcon />,
    'Patients': <AccessibleForwardIcon />,
    'Patient Records': <AccessibleForwardIcon />,
    'Patient Flow': <PeopleIcon />,
    'Staff Management': <GroupIcon />,
    'Doctors': <LocalHospitalIcon />,
    'Services': <VaccinesIcon />,
    'Schedule': <ScheduleIcon />,
    'Schedule Management': <ScheduleIcon />,
    'Users': <GroupIcon />,
    'User Management': <GroupIcon />,
    'Institutions': <BusinessIcon />,
    'Reports': <AssessmentIcon />,
    'Analytics': <AnalyticsIcon />,
    'Settings': <SettingsIcon />,
    'Resource Management': <BusinessIcon />,
    'My Schedule': <ScheduleIcon />,
    'Find Doctors': <LocalHospitalIcon />,
    'Find Institutions': <BusinessIcon />,
    'My Prescriptions': <ReceiptIcon />,
    'Medical History': <AssessmentIcon />,
    'History': <AssessmentIcon />,
  };
  return iconMap[label] || <DashboardOutlinedIcon />;
};

export default function Sidebar({ open, handleDrawerOpen, handleDrawerClose, items = [], role }) {
  const { pathname } = useLocation();
  const { logout } = useContext(AuthContext);

  const handleLogout = () => {
    logout();
  };

  // If no items provided, show default items based on role
  const menuItems = items.length > 0 ? items : [];

  return (
    <Drawer
      variant="permanent"
      open={open}
      onMouseEnter={handleDrawerOpen}
      onMouseLeave={handleDrawerClose}
      PaperProps={{
        sx: {
          backgroundColor: '#2c3e50',
          color: 'white',
        },
      }}
    >
      <DrawerHeader>
        <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
          {open && (
            <Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>
              {role ? `${role.charAt(0).toUpperCase() + role.slice(1)} Portal` : 'Portal'}
            </Typography>
          )}
        </Box>
        <IconButton onClick={handleDrawerClose} sx={{ color: 'white' }}>
          <MenuIcon />
        </IconButton>
      </DrawerHeader>
      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.2)' }} />
      <List>
        {menuItems.map(({ label, path, icon }) => (
          <ListItem key={label} disablePadding sx={{ display: 'block' }}>
            <ListItemButton
              component={NavLink}
              to={path}
              selected={pathname === path}
              sx={{
                minHeight: 48,
                justifyContent: open ? 'initial' : 'center',
                px: 2.5,
                color: 'white',
                '&.Mui-selected': {
                  backgroundColor: '#4caf50',
                },
                '&.Mui-selected:hover': {
                  backgroundColor: '#4caf50',
                },
                '&:hover': {
                  backgroundColor: '#34495e',
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: open ? 3 : 'auto',
                  justifyContent: 'center',
                  color: '#fff',
                }}
              >
                {icon || getIconForLabel(label)}
              </ListItemIcon>
              <ListItemText primary={label} sx={{ opacity: open ? 1 : 0 }} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.2)' }} />
      <List>
        <ListItem key="Logout" disablePadding sx={{ display: 'block' }}>
          <ListItemButton
            onClick={handleLogout}
            sx={{
              minHeight: 48,
              justifyContent: open ? 'initial' : 'center',
              px: 2.5,
              color: 'white',
              '&:hover': {
                backgroundColor: '#d32f2f',
              },
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 0,
                mr: open ? 3 : 'auto',
                justifyContent: 'center',
                color: '#fff',
              }}
            >
              <LogoutOutlinedIcon />
            </ListItemIcon>
            <ListItemText primary="Logout" sx={{ opacity: open ? 1 : 0 }} />
          </ListItemButton>
        </ListItem>
      </List>
    </Drawer>
  );
}

