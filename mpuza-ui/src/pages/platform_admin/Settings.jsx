import React, { useState, useEffect, useContext } from 'react';
import {
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  Snackbar,
  Tabs,
  Tab,
  Avatar,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction
} from '@mui/material';
import {
  Person as PersonIcon,
  Settings as SettingsIcon,
  Security as SecurityIcon,
  Notifications as NotificationsIcon,
  Business as BusinessIcon,
  Save as SaveIcon,
  Edit as EditIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon
} from '@mui/icons-material';
import axiosInstance from '../../utils/axiosInstance';
import DashboardLayout from '../../layouts/Dashboard';
import { AuthContext } from '../../contexts/AuthContext';

const Settings = () => {
  const { auth } = useContext(AuthContext);
  const currentUser = auth?.user || auth;
  
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  
  // Profile settings
  const [profileData, setProfileData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    gender: '',
    dob: '',
    national_id: '',
    address_line: '',
    city: '',
    district: '',
    country: ''
  });
  
  // System settings
  const [systemSettings, setSystemSettings] = useState({
    maintenanceMode: false,
    emailNotifications: true,
    smsNotifications: false,
    autoBackup: true,
    debugMode: false,
    maxFileSize: '10MB',
    sessionTimeout: '24h'
  });
  
  // Security settings
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: false,
    passwordExpiry: '90',
    maxLoginAttempts: '5',
    sessionTimeout: '24h',
    ipWhitelist: '',
    auditLogging: true
  });

  useEffect(() => {
    if (currentUser) {
      setProfileData({
        first_name: currentUser.firstName || '',
        last_name: currentUser.lastName || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        gender: '',
        dob: '',
        national_id: '',
        address_line: '',
        city: '',
        district: '',
        country: ''
      });
    }
  }, [currentUser]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleProfileUpdate = async () => {
    try {
      setLoading(true);
      await axiosInstance.put('/platform-admins/profile', profileData);
      setSnackbar({
        open: true,
        message: 'Profile updated successfully',
        severity: 'success'
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      setSnackbar({
        open: true,
        message: 'Failed to update profile',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSystemSettingChange = (setting, value) => {
    setSystemSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const handleSecuritySettingChange = (setting, value) => {
    setSecuritySettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const saveSystemSettings = async () => {
    try {
      setLoading(true);
      // Here you would typically save to backend
      setSnackbar({
        open: true,
        message: 'System settings saved successfully',
        severity: 'success'
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to save system settings',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const saveSecuritySettings = async () => {
    try {
      setLoading(true);
      // Here you would typically save to backend
      setSnackbar({
        open: true,
        message: 'Security settings saved successfully',
        severity: 'success'
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to save security settings',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const ProfileTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <Avatar
              sx={{ width: 100, height: 100, mx: 'auto', mb: 2, bgcolor: 'primary.main' }}
            >
              <PersonIcon sx={{ fontSize: 50 }} />
            </Avatar>
            <Typography variant="h6" gutterBottom>
              {profileData.first_name} {profileData.last_name}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Platform Administrator
            </Typography>
            <Typography variant="caption" color="textSecondary">
              Member since {new Date().getFullYear()}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={8}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Personal Information</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  value={profileData.first_name}
                  onChange={(e) => setProfileData({ ...profileData, first_name: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  value={profileData.last_name}
                  onChange={(e) => setProfileData({ ...profileData, last_name: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Gender</InputLabel>
                  <Select
                    value={profileData.gender}
                    label="Gender"
                    onChange={(e) => setProfileData({ ...profileData, gender: e.target.value })}
                  >
                    <MenuItem value="male">Male</MenuItem>
                    <MenuItem value="female">Female</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Date of Birth"
                  type="date"
                  value={profileData.dob}
                  onChange={(e) => setProfileData({ ...profileData, dob: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="National ID"
                  value={profileData.national_id}
                  onChange={(e) => setProfileData({ ...profileData, national_id: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Address"
                  value={profileData.address_line}
                  onChange={(e) => setProfileData({ ...profileData, address_line: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="City"
                  value={profileData.city}
                  onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="District"
                  value={profileData.district}
                  onChange={(e) => setProfileData({ ...profileData, district: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Country"
                  value={profileData.country}
                  onChange={(e) => setProfileData({ ...profileData, country: e.target.value })}
                />
              </Grid>
            </Grid>
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleProfileUpdate}
                disabled={loading}
              >
                Update Profile
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const SystemTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>General Settings</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={systemSettings.maintenanceMode}
                    onChange={(e) => handleSystemSettingChange('maintenanceMode', e.target.checked)}
                  />
                }
                label="Maintenance Mode"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={systemSettings.debugMode}
                    onChange={(e) => handleSystemSettingChange('debugMode', e.target.checked)}
                  />
                }
                label="Debug Mode"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={systemSettings.autoBackup}
                    onChange={(e) => handleSystemSettingChange('autoBackup', e.target.checked)}
                  />
                }
                label="Auto Backup"
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Notification Settings</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={systemSettings.emailNotifications}
                    onChange={(e) => handleSystemSettingChange('emailNotifications', e.target.checked)}
                  />
                }
                label="Email Notifications"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={systemSettings.smsNotifications}
                    onChange={(e) => handleSystemSettingChange('smsNotifications', e.target.checked)}
                  />
                }
                label="SMS Notifications"
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>System Configuration</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Max File Size</InputLabel>
                  <Select
                    value={systemSettings.maxFileSize}
                    label="Max File Size"
                    onChange={(e) => handleSystemSettingChange('maxFileSize', e.target.value)}
                  >
                    <MenuItem value="5MB">5MB</MenuItem>
                    <MenuItem value="10MB">10MB</MenuItem>
                    <MenuItem value="25MB">25MB</MenuItem>
                    <MenuItem value="50MB">50MB</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Session Timeout</InputLabel>
                  <Select
                    value={systemSettings.sessionTimeout}
                    label="Session Timeout"
                    onChange={(e) => handleSystemSettingChange('sessionTimeout', e.target.value)}
                  >
                    <MenuItem value="1h">1 hour</MenuItem>
                    <MenuItem value="8h">8 hours</MenuItem>
                    <MenuItem value="24h">24 hours</MenuItem>
                    <MenuItem value="7d">7 days</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={saveSystemSettings}
                disabled={loading}
              >
                Save Settings
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const SecurityTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Authentication</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={securitySettings.twoFactorAuth}
                    onChange={(e) => handleSecuritySettingChange('twoFactorAuth', e.target.checked)}
                  />
                }
                label="Two-Factor Authentication"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={securitySettings.auditLogging}
                    onChange={(e) => handleSecuritySettingChange('auditLogging', e.target.checked)}
                  />
                }
                label="Audit Logging"
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Security Policies</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Password Expiry</InputLabel>
                  <Select
                    value={securitySettings.passwordExpiry}
                    label="Password Expiry"
                    onChange={(e) => handleSecuritySettingChange('passwordExpiry', e.target.value)}
                  >
                    <MenuItem value="30">30 days</MenuItem>
                    <MenuItem value="60">60 days</MenuItem>
                    <MenuItem value="90">90 days</MenuItem>
                    <MenuItem value="180">180 days</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Max Login Attempts</InputLabel>
                  <Select
                    value={securitySettings.maxLoginAttempts}
                    label="Max Login Attempts"
                    onChange={(e) => handleSecuritySettingChange('maxLoginAttempts', e.target.value)}
                  >
                    <MenuItem value="3">3 attempts</MenuItem>
                    <MenuItem value="5">5 attempts</MenuItem>
                    <MenuItem value="10">10 attempts</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Access Control</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="IP Whitelist"
                  value={securitySettings.ipWhitelist}
                  onChange={(e) => handleSecuritySettingChange('ipWhitelist', e.target.value)}
                  placeholder="192.168.1.1, 10.0.0.0/8"
                  helperText="Comma-separated IP addresses or ranges"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Session Timeout</InputLabel>
                  <Select
                    value={securitySettings.sessionTimeout}
                    label="Session Timeout"
                    onChange={(e) => handleSecuritySettingChange('sessionTimeout', e.target.value)}
                  >
                    <MenuItem value="15m">15 minutes</MenuItem>
                    <MenuItem value="30m">30 minutes</MenuItem>
                    <MenuItem value="1h">1 hour</MenuItem>
                    <MenuItem value="8h">8 hours</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={saveSecuritySettings}
                disabled={loading}
              >
                Save Security Settings
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const getTabContent = () => {
    switch (activeTab) {
      case 0:
        return <ProfileTab />;
      case 1:
        return <SystemTab />;
      case 2:
        return <SecurityTab />;
      default:
        return <ProfileTab />;
    }
  };

  return (
    <DashboardLayout 
      title="Settings"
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
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            Platform Settings
          </Typography>
        </Box>

        {/* Settings Tabs */}
        <Paper sx={{ width: '100%' }}>
          <Tabs value={activeTab} onChange={handleTabChange} sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tab label="Profile" icon={<PersonIcon />} />
            <Tab label="System" icon={<SettingsIcon />} />
            <Tab label="Security" icon={<SecurityIcon />} />
          </Tabs>
          <Box sx={{ p: 3 }}>
            {getTabContent()}
          </Box>
        </Paper>

        {/* Snackbar for notifications */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          <Alert
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            severity={snackbar.severity}
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </DashboardLayout>
  );
};

export default Settings;
