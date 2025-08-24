// src/components/common/Header.jsx
import React, { useContext, useState } from 'react';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Avatar,
  Menu,
  MenuItem,
  Box,
  Badge,
  Tooltip,
  Divider,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsIcon from '@mui/icons-material/Notifications';
import LanguageIcon from '@mui/icons-material/Language';
import { AuthContext } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Header = ({ open, handleDrawerOpen, headerTitle, userRole, onLogout }) => {
  const { getUserProfile, getBaseUserRole, isInstitutionStaff, logout } = useContext(AuthContext);
  const currentUser = getUserProfile();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
    navigate('/login');
  };

  const handleProfileClick = () => {
    handleMenuClose();
    const profilePath = userRole ? `/${userRole}/profile` : '/profile';
    navigate(profilePath);
  };

  // Get role display name
  const getRoleDisplayName = (role) => {
    switch (role) {
      case 'patient':
        return 'Patient Portal';
      case 'doctor':
        return 'Doctor Portal';
      case 'platform_admin':
        return 'Platform Administration';
      case 'institution_admin':
        return 'Institution Administration';
      case 'institution_manager':
        return 'Institution Management';
      default:
        return 'Healthcare Portal';
    }
  };

  // Get detailed role information for institution staff
  const getDetailedRoleInfo = () => {
    if (isInstitutionStaff()) {
      const baseRole = getBaseUserRole();
      return `${getRoleDisplayName(userRole)} (${baseRole})`;
    }
    return getRoleDisplayName(userRole);
  };

  return (
    <AppBar 
      position="fixed" 
      elevation={0}
      sx={{ 
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(232, 240, 254, 0.8)',
        color: '#2c3e50',
        zIndex: (theme) => theme.zIndex.drawer + 1,
        transition: 'all 0.3s ease'
      }}
    >
      <Toolbar sx={{ 
        justifyContent: 'space-between',
        minHeight: '70px',
        padding: '0 24px'
      }}>
        <Box display="flex" alignItems="center">
          <IconButton
            edge="start"
            color="inherit"
            aria-label="menu"
            onClick={handleDrawerOpen}
            sx={{ 
              mr: 3,
              color: '#4caf50',
              '&:hover': {
                backgroundColor: 'rgba(76, 175, 80, 0.1)',
                transform: 'scale(1.05)'
              },
              transition: 'all 0.2s ease'
            }}
          >
            <MenuIcon />
          </IconButton>
          
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Typography 
              variant="h5" 
              noWrap 
              sx={{ 
                textTransform: 'capitalize', 
                fontWeight: 700,
                color: '#2c3e50',
                lineHeight: 1.2,
                fontSize: '1.5rem'
              }}
            >
              {headerTitle || getDetailedRoleInfo()}
            </Typography>
            <Typography 
              variant="caption" 
              sx={{ 
                color: '#7f8c8d',
                fontWeight: 500,
                fontSize: '0.85rem',
                marginTop: '2px'
              }}
            >
              Welcome back, {currentUser?.firstName || 'User'}
            </Typography>
          </Box>
        </Box>

        <Box display="flex" alignItems="center" gap={1}>
          <Tooltip title="Notifications" arrow>
            <IconButton 
              color="inherit"
              sx={{ 
                color: '#7f8c8d',
                '&:hover': {
                  backgroundColor: 'rgba(76, 175, 80, 0.1)',
                  color: '#4caf50',
                  transform: 'scale(1.05)'
                },
                transition: 'all 0.2s ease'
              }}
            >
              <Badge badgeContent={0} color="error" sx={{ '& .MuiBadge-badge': { fontSize: '0.7rem' } }}>
                <NotificationsIcon />
              </Badge>
            </IconButton>
          </Tooltip>

          <Tooltip title="Language (Coming Soon)" arrow>
            <IconButton 
              color="inherit"
              sx={{ 
                color: '#7f8c8d',
                '&:hover': {
                  backgroundColor: 'rgba(76, 175, 80, 0.1)',
                  color: '#4caf50',
                  transform: 'scale(1.05)'
                },
                transition: 'all 0.2s ease'
              }}
            >
              <LanguageIcon />
            </IconButton>
          </Tooltip>

          <Divider orientation="vertical" flexItem sx={{ mx: 1, height: 32 }} />

          <Tooltip title="Account Settings" arrow>
            <IconButton 
              color="inherit" 
              onClick={handleMenuOpen}
              sx={{ 
                '&:hover': {
                  transform: 'scale(1.05)'
                },
                transition: 'all 0.2s ease'
              }}
            >
              {currentUser?.profileImageUrl ? (
                <Avatar 
                  alt={`${currentUser.firstName} ${currentUser.lastName}`} 
                  src={currentUser.profileImageUrl}
                  sx={{ 
                    width: 40, 
                    height: 40,
                    border: '2px solid #4caf50',
                    '&:hover': {
                      borderColor: '#388e3c'
                    }
                  }}
                />
              ) : (
                <Avatar 
                  sx={{ 
                    bgcolor: '#4caf50',
                    width: 40, 
                    height: 40,
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    border: '2px solid #4caf50',
                    '&:hover': {
                      bgcolor: '#388e3c',
                      borderColor: '#388e3c'
                    }
                  }}
                >
                  {currentUser?.firstName?.charAt(0)}{currentUser?.lastName?.charAt(0)}
                </Avatar>
              )}
            </IconButton>
          </Tooltip>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            PaperProps={{
              sx: {
                mt: 1,
                minWidth: 200,
                borderRadius: 2,
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
                border: '1px solid rgba(232, 240, 254, 0.8)'
              }
            }}
          >
            <MenuItem disabled sx={{ opacity: 1, cursor: 'default' }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#2c3e50' }}>
                  {currentUser?.firstName} {currentUser?.lastName}
                </Typography>
                <Typography variant="caption" sx={{ color: '#7f8c8d', marginTop: '2px' }}>
                  {getDetailedRoleInfo()}
                </Typography>
              </Box>
            </MenuItem>
            
            {isInstitutionStaff() && (
              <MenuItem disabled sx={{ opacity: 1, cursor: 'default' }}>
                <Typography variant="caption" sx={{ color: '#7f8c8d', fontStyle: 'italic' }}>
                  Institution Staff Member
                </Typography>
              </MenuItem>
            )}
            
            <Divider sx={{ my: 1 }} />
            
            <MenuItem 
              onClick={handleProfileClick}
              sx={{ 
                '&:hover': { backgroundColor: 'rgba(76, 175, 80, 0.1)' },
                color: '#2c3e50'
              }}
            >
              Profile
            </MenuItem>
            
            <MenuItem 
              onClick={handleLogout}
              sx={{ 
                '&:hover': { backgroundColor: 'rgba(220, 53, 69, 0.1)' },
                color: '#dc3545'
              }}
            >
              Logout
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
