import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  People as PeopleIcon,
  Business as BusinessIcon,
  LocalHospital as HospitalIcon,
  Schedule as ScheduleIcon,
  Assessment as AssessmentIcon
} from '@mui/icons-material';
import axiosInstance from '../../utils/axiosInstance';
import DashboardLayout from '../../layouts/Dashboard';

// Simple chart components (you can replace these with proper chart libraries like Chart.js or Recharts)
const SimpleBarChart = ({ data, title, color = 'primary.main' }) => (
  <Box sx={{ mt: 2 }}>
    <Typography variant="h6" gutterBottom>{title}</Typography>
    <Box sx={{ display: 'flex', alignItems: 'end', height: 200, gap: 1 }}>
      {data.map((item, index) => (
        <Box
          key={index}
          sx={{
            flex: 1,
            height: `${(item.value / Math.max(...data.map(d => d.value))) * 100}%`,
            backgroundColor: color,
            borderRadius: '4px 4px 0 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 20
          }}
        >
          <Typography variant="caption" sx={{ color: 'white', writingMode: 'vertical-rl' }}>
            {item.value}
          </Typography>
        </Box>
      ))}
    </Box>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
      {data.map((item, index) => (
        <Typography key={index} variant="caption" sx={{ flex: 1, textAlign: 'center' }}>
          {item.label}
        </Typography>
      ))}
    </Box>
  </Box>
);

const SimpleLineChart = ({ data, title, color = 'primary.main' }) => (
  <Box sx={{ mt: 2 }}>
    <Typography variant="h6" gutterBottom>{title}</Typography>
    <Box sx={{ position: 'relative', height: 200 }}>
      <svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0 }}>
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2"
          points={data.map((item, index) => 
            `${(index / (data.length - 1)) * 100},${100 - (item.value / Math.max(...data.map(d => d.value))) * 100}`
          ).join(' ')}
        />
        {data.map((item, index) => (
          <circle
            key={index}
            cx={`${(index / (data.length - 1)) * 100}%`}
            cy={`${100 - (item.value / Math.max(...data.map(d => d.value))) * 100}%`}
            r="4"
            fill={color}
          />
        ))}
      </svg>
    </Box>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
      {data.map((item, index) => (
        <Typography key={index} variant="caption" sx={{ flex: 1, textAlign: 'center' }}>
          {item.label}
        </Typography>
      ))}
    </Box>
  </Box>
);

const Analytics = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [period, setPeriod] = useState('30');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Analytics data
  const [userAnalytics, setUserAnalytics] = useState([]);
  const [institutionAnalytics, setInstitutionAnalytics] = useState([]);
  const [appointmentAnalytics, setAppointmentAnalytics] = useState([]);
  const [revenueAnalytics, setRevenueAnalytics] = useState([]);

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);

      const [userAnalytics, institutionAnalytics, appointmentAnalytics, revenueAnalytics] = await Promise.all([
        axiosInstance.get(`/platform-admins/analytics/users?period=${period}`),
        axiosInstance.get('/platform-admins/analytics/institutions'),
        axiosInstance.get(`/platform-admins/analytics/appointments?period=${period}`),
        axiosInstance.get('/platform-admins/analytics/revenue')
      ]);

      setUserAnalytics(userAnalytics.data);
      setInstitutionAnalytics(institutionAnalytics.data);
      setAppointmentAnalytics(appointmentAnalytics.data);
      setRevenueAnalytics(revenueAnalytics.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setError('Failed to fetch analytics data');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const getTabContent = () => {
    switch (activeTab) {
      case 0:
        return <OverviewTab />;
      case 1:
        return <UsersTab />;
      case 2:
        return <InstitutionsTab />;
      case 3:
        return <AppointmentsTab />;
      case 4:
        return <RevenueTab />;
      default:
        return <OverviewTab />;
    }
  };

  const OverviewTab = () => (
    <Grid container spacing={3}>
      {/* Key Metrics */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>User Growth</Typography>
            <SimpleLineChart
              data={userAnalytics.map(item => ({
                label: item.date,
                value: parseInt(item.count)
              }))}
              title="User Registrations"
              color="#1976d2"
            />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Institution Distribution</Typography>
            <SimpleBarChart
              data={institutionAnalytics.map(item => ({
                label: item.type,
                value: parseInt(item.count)
              }))}
              title="Institutions by Type"
              color="#2e7d32"
            />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Appointment Trends</Typography>
            <SimpleLineChart
              data={appointmentAnalytics.map(item => ({
                label: item.date,
                value: parseInt(item.count)
              }))}
              title="Appointments by Status"
              color="#ed6c02"
            />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Platform Activity</Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="textSecondary">
                Recent platform activity and key performance indicators
              </Typography>
              <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">Active Users Today</Typography>
                  <Typography variant="body2" fontWeight="bold">1,234</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">New Registrations</Typography>
                  <Typography variant="body2" fontWeight="bold">45</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">Appointments Booked</Typography>
                  <Typography variant="body2" fontWeight="bold">89</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">System Uptime</Typography>
                  <Typography variant="body2" fontWeight="bold" color="success.main">99.9%</Typography>
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const UsersTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>User Analytics</Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell>Count</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {userAnalytics.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.date}</TableCell>
                      <TableCell>
                        <Chip
                          label={item.role.replace('_', ' ')}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{item.count}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const InstitutionsTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Institution Distribution</Typography>
            <SimpleBarChart
              data={institutionAnalytics.map(item => ({
                label: item.type,
                value: parseInt(item.count)
              }))}
              title="Institutions by Type"
              color="#2e7d32"
            />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Institution Statistics</Typography>
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {institutionAnalytics.map((item, index) => (
                  <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                      {item.type}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="h6">{item.count}</Typography>
                      <Typography variant="caption" color="textSecondary">institutions</Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const AppointmentsTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Appointment Trends</Typography>
            <SimpleLineChart
              data={appointmentAnalytics.map(item => ({
                label: item.date,
                value: parseInt(item.count)
              }))}
              title="Appointments Over Time"
              color="#ed6c02"
            />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Appointment Status</Typography>
            <Box sx={{ mt: 2 }}>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Status</TableCell>
                      <TableCell>Count</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {appointmentAnalytics.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Chip
                            label={item.status}
                            size="small"
                            color={
                              item.status === 'completed' ? 'success' :
                              item.status === 'confirmed' ? 'primary' :
                              item.status === 'pending' ? 'warning' : 'default'
                            }
                          />
                        </TableCell>
                        <TableCell>{item.count}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const RevenueTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Revenue Analytics</Typography>
            <Alert severity="info" sx={{ mt: 2 }}>
              Revenue analytics will be implemented based on your business model and payment structure.
              This could include subscription fees, transaction fees, or other revenue streams.
            </Alert>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="textSecondary">
                Potential revenue metrics to track:
              </Typography>
              <Box component="ul" sx={{ mt: 1, pl: 2 }}>
                <li>Platform subscription fees</li>
                <li>Transaction fees from appointments</li>
                <li>Premium service charges</li>
                <li>Institution partnership fees</li>
                <li>Advertising revenue</li>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  if (loading) {
    return (
      <DashboardLayout 
        title="Analytics"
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
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
          <CircularProgress />
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout 
      title="Analytics"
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
            Platform Analytics
          </Typography>
          <FormControl sx={{ minWidth: 120 }}>
            <InputLabel>Period</InputLabel>
            <Select
              value={period}
              label="Period"
              onChange={(e) => setPeriod(e.target.value)}
            >
              <MenuItem value="7">Last 7 days</MenuItem>
              <MenuItem value="30">Last 30 days</MenuItem>
              <MenuItem value="90">Last 90 days</MenuItem>
              <MenuItem value="365">Last year</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Quick Stats */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <PeopleIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                <Typography variant="h4" color="primary.main">
                  {userAnalytics.reduce((sum, item) => sum + parseInt(item.count), 0)}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Total Users
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <BusinessIcon sx={{ fontSize: 40, color: 'secondary.main', mb: 1 }} />
                <Typography variant="h4" color="secondary.main">
                  {institutionAnalytics.reduce((sum, item) => sum + parseInt(item.count), 0)}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Total Institutions
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <HospitalIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
                <Typography variant="h4" color="success.main">
                  {appointmentAnalytics.reduce((sum, item) => sum + parseInt(item.count), 0)}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Total Appointments
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <TrendingUpIcon sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
                <Typography variant="h4" color="warning.main">
                  {userAnalytics.length > 0 ? 
                    Math.round((userAnalytics[userAnalytics.length - 1].count / userAnalytics[0].count) * 100) : 0
                  }%
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Growth Rate
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Analytics Tabs */}
        <Paper sx={{ width: '100%' }}>
          <Tabs value={activeTab} onChange={handleTabChange} sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tab label="Overview" />
            <Tab label="Users" />
            <Tab label="Institutions" />
            <Tab label="Appointments" />
            <Tab label="Revenue" />
          </Tabs>
          <Box sx={{ p: 3 }}>
            {getTabContent()}
          </Box>
        </Paper>
      </Box>
    </DashboardLayout>
  );
};

export default Analytics;
