import React, { useState, useEffect, useContext } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  DialogContentText,
  TextField,
  Typography,
  Chip,
  IconButton,
  Alert,
  Snackbar,
  Grid,
  Tooltip,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper
} from '@mui/material';
import {
  Visibility as ViewIcon,
  CheckCircle as ConfirmIcon,
  Cancel as CancelIcon,
  Schedule as RescheduleIcon,
  CheckCircleOutline as CompleteIcon,
  Person as PersonIcon,
  LocationOn as LocationOnIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  MedicalServices as MedicalIcon,
  FilterList as FilterIcon,
  Clear as ClearIcon
} from '@mui/icons-material';
import DashboardLayout from '../../layouts/Dashboard';
import { AuthContext } from '../../contexts/AuthContext';
import axiosInstance from '../../utils/axiosInstance';

const Appointments = () => {
  const { auth } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State for appointment actions
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [rescheduleDialogOpen, setRescheduleDialogOpen] = useState(false);
  const [completeDialogOpen, setCompleteDialogOpen] = useState(false);
  const [actionAppointment, setActionAppointment] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [rescheduleData, setRescheduleData] = useState({ new_date: '', new_time: '', reason: '' });
  const [completeData, setCompleteData] = useState({ notes: '', diagnosis: '', prescription: '' });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, [statusFilter, dateFilter]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/appointments');
      setAppointments(response.data.appointments || []);
    } catch (err) {
      setError('Failed to load appointments.');
    } finally {
      setLoading(false);
    }
  };

  // Appointment lifecycle functions
  const handleConfirm = async (appointmentId) => {
    try {
      await axiosInstance.patch(`/appointments/${appointmentId}/confirm`);
      setSnackbar({
        open: true,
        message: 'Appointment confirmed successfully',
        severity: 'success'
      });
      fetchAppointments();
    } catch (error) {
      console.error('Error confirming appointment:', error);
      setSnackbar({
        open: true,
        message: 'Failed to confirm appointment',
        severity: 'error'
      });
    }
  };

  const handleCancel = async () => {
    try {
      await axiosInstance.patch(`/appointments/${actionAppointment.id}/cancel`, {
        reason: cancelReason
      });
      setSnackbar({
        open: true,
        message: 'Appointment cancelled successfully',
        severity: 'success'
      });
      setCancelDialogOpen(false);
      setCancelReason('');
      setActionAppointment(null);
      fetchAppointments();
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      setSnackbar({
        open: true,
        message: 'Failed to cancel appointment',
        severity: 'error'
      });
    }
  };

  const handleReschedule = async () => {
    try {
      await axiosInstance.patch(`/appointments/${actionAppointment.id}/reschedule`, rescheduleData);
      setSnackbar({
        open: true,
        message: 'Appointment rescheduled successfully',
        severity: 'success'
      });
      setRescheduleDialogOpen(false);
      setRescheduleData({ new_date: '', new_time: '', reason: '' });
      setActionAppointment(null);
      fetchAppointments();
    } catch (error) {
      console.error('Error rescheduling appointment:', error);
      setSnackbar({
        open: true,
        message: 'Failed to reschedule appointment',
        severity: 'error'
      });
    }
  };

  const handleComplete = async () => {
    try {
      await axiosInstance.patch(`/appointments/${actionAppointment.id}/complete`, completeData);
      setSnackbar({
        open: true,
        message: 'Appointment completed successfully',
        severity: 'success'
      });
      setCompleteDialogOpen(false);
      setCompleteData({ notes: '', diagnosis: '', prescription: '' });
      setActionAppointment(null);
      fetchAppointments();
    } catch (error) {
      console.error('Error completing appointment:', error);
      setSnackbar({
        open: true,
        message: 'Failed to complete appointment',
        severity: 'error'
      });
    }
  };

  const openViewDialog = (appointment) => {
    setActionAppointment(appointment);
    setViewDialogOpen(true);
  };

  const openCancelDialog = (appointment) => {
    setActionAppointment(appointment);
    setCancelDialogOpen(true);
  };

  const openRescheduleDialog = (appointment) => {
    setActionAppointment(appointment);
    setRescheduleDialogOpen(true);
  };

  const openCompleteDialog = (appointment) => {
    setActionAppointment(appointment);
    setCompleteDialogOpen(true);
  };

  const canPerformAction = (appointment, action) => {
    switch (action) {
      case 'cancel':
        return appointment.status !== 'cancelled' && appointment.status !== 'completed';
      case 'reschedule':
        return appointment.status !== 'cancelled' && appointment.status !== 'completed';
      case 'complete':
        return appointment.status === 'confirmed';
      case 'confirm':
        return appointment.status === 'pending';
      default:
        return false;
    }
  };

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

  const getFilteredAppointments = () => {
    return appointments.filter(appointment => {
      if (statusFilter !== 'all' && appointment.status !== statusFilter) return false;
      if (dateFilter && appointment.appointment_date !== dateFilter) return false;
      return true;
    });
  };

  const getAppointmentStats = () => {
    const filtered = getFilteredAppointments();
    return {
      total: filtered.length,
      pending: filtered.filter(apt => apt.status === 'pending').length,
      confirmed: filtered.filter(apt => apt.status === 'confirmed').length,
      completed: filtered.filter(apt => apt.status === 'completed').length,
      cancelled: filtered.filter(apt => apt.status === 'cancelled').length
    };
  };

  if (loading) {
    return (
      <DashboardLayout title="Manage Appointments">
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography>Loading appointments...</Typography>
        </Box>
      </DashboardLayout>
    );
  }

  const stats = getAppointmentStats();

  return (
    <DashboardLayout title="Manage Appointments">
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: '700', color: '#2c3e50', mb: 2 }}>
            My Appointments
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Manage and track all your patient appointments, confirmations, and consultations
          </Typography>
        </Box>

        {/* Quick Stats */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={2.4}>
            <Card sx={{ 
              p: 2, 
              textAlign: 'center',
              background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
              color: 'white'
            }}>
              <Typography variant="h4" sx={{ fontWeight: '700', mb: 1 }}>
                {stats.total}
              </Typography>
              <Typography variant="body2">
                Total
              </Typography>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2.4}>
            <Card sx={{ 
              p: 2, 
              textAlign: 'center',
              background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
              color: 'white'
            }}>
              <Typography variant="h4" sx={{ fontWeight: '700', mb: 1 }}>
                {stats.pending}
              </Typography>
              <Typography variant="body2">
                Pending
              </Typography>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2.4}>
            <Card sx={{ 
              p: 2, 
              textAlign: 'center',
              background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
              color: 'white'
            }}>
              <Typography variant="h4" sx={{ fontWeight: '700', mb: 1 }}>
                {stats.confirmed}
              </Typography>
              <Typography variant="body2">
                Confirmed
              </Typography>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2.4}>
            <Card sx={{ 
              p: 2, 
              textAlign: 'center',
              background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
              color: 'white'
            }}>
              <Typography variant="h4" sx={{ fontWeight: '700', mb: 1 }}>
                {stats.completed}
              </Typography>
              <Typography variant="body2">
                Completed
              </Typography>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2.4}>
            <Card sx={{ 
              p: 2, 
              textAlign: 'center',
              background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
              color: 'white'
            }}>
              <Typography variant="h4" sx={{ fontWeight: '700', mb: 1 }}>
                {stats.cancelled}
              </Typography>
              <Typography variant="body2">
                Cancelled
              </Typography>
            </Card>
          </Grid>
        </Grid>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Enhanced Filters */}
        <Card sx={{ mb: 4, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <FilterIcon sx={{ color: '#4caf50', mr: 1 }} />
              <Typography variant="h6" sx={{ color: '#2c3e50', fontWeight: '600' }}>
                Filters & Search
              </Typography>
            </Box>
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Status Filter</InputLabel>
                  <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    label="Status Filter"
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="all">All Statuses</MenuItem>
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="confirmed">Confirmed</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                    <MenuItem value="cancelled">Cancelled</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Date Filter"
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      '&:hover fieldset': {
                        borderColor: '#4caf50',
                      },
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Button
                  variant="outlined"
                  startIcon={<ClearIcon />}
                  onClick={() => {
                    setStatusFilter('all');
                    setDateFilter('');
                  }}
                  fullWidth
                  sx={{
                    borderColor: '#f44336',
                    color: '#f44336',
                    borderRadius: 2,
                    '&:hover': {
                      borderColor: '#d32f2f',
                      backgroundColor: 'rgba(244, 67, 54, 0.1)'
                    }
                  }}
                >
                  Clear Filters
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Appointments List */}
        {getFilteredAppointments().length === 0 && !loading && (
          <Card sx={{ 
            p: 6, 
            textAlign: 'center',
            borderRadius: 3,
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            background: 'rgba(76, 175, 80, 0.02)'
          }}>
            <CalendarIcon sx={{ fontSize: '4rem', color: '#ccc', mb: 2 }} />
            <Typography variant="h6" color="textSecondary" sx={{ mb: 2 }}>
              No appointments found
            </Typography>
            <Typography color="textSecondary">
              {statusFilter !== 'all' || dateFilter 
                ? 'Try adjusting your filters to see more appointments.'
                : 'You don\'t have any appointments scheduled at the moment.'
              }
            </Typography>
          </Card>
        )}

        {getFilteredAppointments().length > 0 && (
          <Grid container spacing={3}>
            {getFilteredAppointments().map((appointment) => (
              <Grid item xs={12} md={6} lg={4} key={appointment.id}>
                <Card sx={{ 
                  height: '100%',
                  borderRadius: 3,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                  transition: 'all 0.3s ease',
                  border: `2px solid ${getStatusBackground(appointment.status)}`,
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 30px rgba(76, 175, 80, 0.15)',
                    borderColor: getStatusColor(appointment.status)
                  }
                }}>
                  <CardContent sx={{ p: 3 }}>
                    {/* Appointment Header */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                      <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <CalendarIcon sx={{ color: '#4caf50', mr: 1, fontSize: '1.2rem' }} />
                          <Typography variant="h6" component="h3" sx={{ fontWeight: '700', color: '#2c3e50' }}>
                            {formatDate(appointment.appointment_date)}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <TimeIcon sx={{ color: '#666', mr: 1, fontSize: '1rem' }} />
                          <Typography variant="body2" color="textSecondary" sx={{ fontWeight: '500' }}>
                            {formatTime(appointment.appointment_time)}
                          </Typography>
                        </Box>
                      </Box>
                      <Chip
                        label={appointment.status}
                        sx={{
                          background: getStatusColor(appointment.status),
                          color: 'white',
                          fontWeight: '700',
                          fontSize: '0.75rem',
                          height: '28px'
                        }}
                      />
                    </Box>

                    <Divider sx={{ my: 2, borderColor: 'rgba(0,0,0,0.1)' }} />

                    {/* Patient Information */}
                    <Box sx={{ mb: 3 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Avatar
                          sx={{
                            width: 40,
                            height: 40,
                            background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                            mr: 2,
                            fontSize: '1rem'
                          }}
                        >
                          <PersonIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                            Patient
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: '600', color: '#2c3e50' }}>
                            {appointment.Patient?.user?.first_name} {appointment.Patient?.user?.last_name}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>

                    {/* Institution Information */}
                    <Box sx={{ mb: 3 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <LocationOnIcon sx={{ color: '#666', mr: 1, fontSize: '1rem' }} />
                        <Typography variant="subtitle2" color="textSecondary">
                          Institution
                        </Typography>
                      </Box>
                      <Typography variant="body1" sx={{ fontWeight: '500', color: '#2c3e50' }}>
                        {appointment.Institution?.name || 'N/A'}
                      </Typography>
                    </Box>

                    {/* Purpose */}
                    {appointment.purpose && (
                      <Box sx={{ mb: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <MedicalIcon sx={{ color: '#666', mr: 1, fontSize: '1rem' }} />
                          <Typography variant="subtitle2" color="textSecondary">
                            Purpose
                          </Typography>
                        </Box>
                        <Typography variant="body2" sx={{ color: '#2c3e50', lineHeight: 1.5 }}>
                          {appointment.purpose}
                        </Typography>
                      </Box>
                    )}

                    {/* Enhanced Actions */}
                    <Box sx={{ 
                      display: 'flex', 
                      gap: 1, 
                      flexWrap: 'wrap', 
                      mt: 3,
                      pt: 2,
                      borderTop: '1px solid rgba(0,0,0,0.1)'
                    }}>
                      <Tooltip title="View Details">
                        <IconButton 
                          onClick={() => openViewDialog(appointment)} 
                          size="small"
                          sx={{
                            background: 'rgba(76, 175, 80, 0.1)',
                            color: '#4caf50',
                            '&:hover': {
                              background: 'rgba(76, 175, 80, 0.2)',
                              transform: 'scale(1.1)'
                            }
                          }}
                        >
                          <ViewIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      {canPerformAction(appointment, 'confirm') && (
                        <Tooltip title="Confirm Appointment">
                          <IconButton 
                            onClick={() => handleConfirm(appointment.id)} 
                            size="small"
                            sx={{
                              background: 'rgba(76, 175, 80, 0.1)',
                              color: '#4caf50',
                              '&:hover': {
                                background: 'rgba(76, 175, 80, 0.2)',
                                transform: 'scale(1.1)'
                              }
                            }}
                          >
                            <ConfirmIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}

                      {canPerformAction(appointment, 'cancel') && (
                        <Tooltip title="Cancel Appointment">
                          <IconButton 
                            onClick={() => openCancelDialog(appointment)} 
                            size="small"
                            sx={{
                              background: 'rgba(244, 67, 54, 0.1)',
                              color: '#f44336',
                              '&:hover': {
                                background: 'rgba(244, 67, 54, 0.2)',
                                transform: 'scale(1.1)'
                              }
                            }}
                          >
                            <CancelIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}

                      {canPerformAction(appointment, 'reschedule') && (
                        <Tooltip title="Reschedule Appointment">
                          <IconButton 
                            onClick={() => openRescheduleDialog(appointment)} 
                            size="small"
                            sx={{
                              background: 'rgba(255, 152, 0, 0.1)',
                              color: '#ff9800',
                              '&:hover': {
                                background: 'rgba(255, 152, 0, 0.2)',
                                transform: 'scale(1.1)'
                              }
                            }}
                          >
                            <RescheduleIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}

                      {canPerformAction(appointment, 'complete') && (
                        <Tooltip title="Complete Appointment">
                          <IconButton 
                            onClick={() => openCompleteDialog(appointment)} 
                            size="small"
                            sx={{
                              background: 'rgba(33, 150, 243, 0.1)',
                              color: '#2196f3',
                              '&:hover': {
                                background: 'rgba(33, 150, 243, 0.2)',
                                transform: 'scale(1.1)'
                              }
                            }}
                          >
                            <CompleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Enhanced View Appointment Dialog */}
        <Dialog 
          open={viewDialogOpen} 
          onClose={() => setViewDialogOpen(false)} 
          maxWidth="md" 
          fullWidth
          PaperProps={{
            sx: { borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ 
            background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
            color: 'white',
            borderRadius: '12px 12px 0 0'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <CalendarIcon sx={{ mr: 2 }} />
              <Typography variant="h6">
                Appointment Details
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ p: 3 }}>
            {actionAppointment && (
              <Grid container spacing={3} sx={{ mt: 1 }}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <CalendarIcon sx={{ color: '#4caf50', mr: 1 }} />
                    <Typography variant="subtitle2" color="textSecondary">Date</Typography>
                  </Box>
                  <Typography variant="body1" sx={{ mb: 2, fontWeight: '500' }}>
                    {formatDate(actionAppointment.appointment_date)}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <TimeIcon sx={{ color: '#4caf50', mr: 1 }} />
                    <Typography variant="subtitle2" color="textSecondary">Time</Typography>
                  </Box>
                  <Typography variant="body1" sx={{ mb: 2, fontWeight: '500' }}>
                    {formatTime(actionAppointment.appointment_time)}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <PersonIcon sx={{ color: '#4caf50', mr: 1 }} />
                    <Typography variant="subtitle2" color="textSecondary">Patient</Typography>
                  </Box>
                  <Typography variant="body1" sx={{ mb: 2, fontWeight: '500' }}>
                    {actionAppointment.Patient?.user?.first_name} {actionAppointment.Patient?.user?.last_name}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <LocationOnIcon sx={{ color: '#4caf50', mr: 1 }} />
                    <Typography variant="subtitle2" color="textSecondary">Institution</Typography>
                  </Box>
                  <Typography variant="body1" sx={{ mb: 2, fontWeight: '500' }}>
                    {actionAppointment.Institution?.name || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <MedicalIcon sx={{ color: '#4caf50', mr: 1 }} />
                    <Typography variant="subtitle2" color="textSecondary">Purpose</Typography>
                  </Box>
                  <Typography variant="body1" sx={{ mb: 2, fontWeight: '500' }}>
                    {actionAppointment.purpose || 'No purpose specified'}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <MedicalIcon sx={{ color: '#4caf50', mr: 1 }} />
                    <Typography variant="subtitle2" color="textSecondary">Notes</Typography>
                  </Box>
                  <Typography variant="body1" sx={{ mb: 2, fontWeight: '500' }}>
                    {actionAppointment.notes || 'No notes'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <CalendarIcon sx={{ color: '#4caf50', mr: 1 }} />
                    <Typography variant="subtitle2" color="textSecondary">Status</Typography>
                  </Box>
                  <Chip
                    label={actionAppointment.status}
                    sx={{
                      background: getStatusColor(actionAppointment.status),
                      color: 'white',
                      fontWeight: '700',
                      mb: 2
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <CalendarIcon sx={{ color: '#4caf50', mr: 1 }} />
                    <Typography variant="subtitle2" color="textSecondary">Created</Typography>
                  </Box>
                  <Typography variant="body1" sx={{ mb: 2, fontWeight: '500' }}>
                    {formatDate(actionAppointment.created_at)}
                  </Typography>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button 
              onClick={() => setViewDialogOpen(false)}
              variant="outlined"
              sx={{ borderRadius: 2 }}
            >
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* Enhanced Cancel Appointment Dialog */}
        <Dialog 
          open={cancelDialogOpen} 
          onClose={() => setCancelDialogOpen(false)}
          PaperProps={{
            sx: { borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ 
            background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
            color: 'white',
            borderRadius: '12px 12px 0 0'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <CancelIcon sx={{ mr: 2 }} />
              <Typography variant="h6">
                Cancel Appointment
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ p: 3 }}>
            <DialogContentText sx={{ mb: 3, color: '#2c3e50' }}>
              Are you sure you want to cancel this appointment? Please provide a reason for cancellation.
            </DialogContentText>
            <TextField
              autoFocus
              margin="dense"
              label="Cancellation Reason"
              fullWidth
              variant="outlined"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              multiline
              rows={3}
              placeholder="Please provide a reason for cancellation..."
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  '&:hover fieldset': {
                    borderColor: '#f44336',
                  },
                },
              }}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button 
              onClick={() => setCancelDialogOpen(false)}
              variant="outlined"
              sx={{ borderRadius: 2 }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleCancel} 
              color="error" 
              variant="contained"
              sx={{
                background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #d32f2f 0%, #c62828 100%)'
                },
                borderRadius: 2
              }}
            >
              Confirm Cancellation
            </Button>
          </DialogActions>
        </Dialog>

        {/* Enhanced Reschedule Appointment Dialog */}
        <Dialog 
          open={rescheduleDialogOpen} 
          onClose={() => setRescheduleDialogOpen(false)} 
          maxWidth="sm" 
          fullWidth
          PaperProps={{
            sx: { borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ 
            background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
            color: 'white',
            borderRadius: '12px 12px 0 0'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <RescheduleIcon sx={{ mr: 2 }} />
              <Typography variant="h6">
                Reschedule Appointment
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ p: 3 }}>
            <DialogContentText sx={{ mb: 3, color: '#2c3e50' }}>
              Select new date and time for this appointment.
            </DialogContentText>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  label="New Date"
                  type="date"
                  fullWidth
                  value={rescheduleData.new_date}
                  onChange={(e) => setRescheduleData({ ...rescheduleData, new_date: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      '&:hover fieldset': {
                        borderColor: '#ff9800',
                      },
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="New Time"
                  type="time"
                  fullWidth
                  value={rescheduleData.new_time}
                  onChange={(e) => setRescheduleData({ ...rescheduleData, new_time: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      '&:hover fieldset': {
                        borderColor: '#ff9800',
                      },
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Reason for Rescheduling"
                  fullWidth
                  variant="outlined"
                  value={rescheduleData.reason}
                  onChange={(e) => setRescheduleData({ ...rescheduleData, reason: e.target.value })}
                  multiline
                  rows={2}
                  placeholder="Please provide a reason for rescheduling..."
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      '&:hover fieldset': {
                        borderColor: '#ff9800',
                      },
                    },
                  }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button 
              onClick={() => setRescheduleDialogOpen(false)}
              variant="outlined"
              sx={{ borderRadius: 2 }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleReschedule} 
              color="primary" 
              variant="contained"
              disabled={!rescheduleData.new_date || !rescheduleData.new_time}
              sx={{
                background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #f57c00 0%, #ef6c00 100%)'
                },
                borderRadius: 2
              }}
            >
              Reschedule
            </Button>
          </DialogActions>
        </Dialog>

        {/* Enhanced Complete Appointment Dialog */}
        <Dialog 
          open={completeDialogOpen} 
          onClose={() => setCompleteDialogOpen(false)} 
          maxWidth="md" 
          fullWidth
          PaperProps={{
            sx: { borderRadius: 3 }
          }}
        >
          <DialogTitle sx={{ 
            background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
            color: 'white',
            borderRadius: '12px 12px 0 0'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <CompleteIcon sx={{ mr: 2 }} />
              <Typography variant="h6">
                Complete Appointment
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ p: 3 }}>
            <DialogContentText sx={{ mb: 3, color: '#2c3e50' }}>
              Please provide consultation details to complete this appointment.
            </DialogContentText>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  label="Consultation Notes"
                  fullWidth
                  variant="outlined"
                  value={completeData.notes}
                  onChange={(e) => setCompleteData({ ...completeData, notes: e.target.value })}
                  multiline
                  rows={3}
                  placeholder="Enter consultation notes..."
                  required
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      '&:hover fieldset': {
                        borderColor: '#4caf50',
                      },
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Diagnosis"
                  fullWidth
                  variant="outlined"
                  value={completeData.diagnosis}
                  onChange={(e) => setCompleteData({ ...completeData, diagnosis: e.target.value })}
                  multiline
                  rows={2}
                  placeholder="Enter diagnosis..."
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      '&:hover fieldset': {
                        borderColor: '#4caf50',
                      },
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Prescription"
                  fullWidth
                  variant="outlined"
                  value={completeData.prescription}
                  onChange={(e) => setCompleteData({ ...completeData, prescription: e.target.value })}
                  multiline
                  rows={2}
                  placeholder="Enter prescription details..."
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      '&:hover fieldset': {
                        borderColor: '#4caf50',
                      },
                    },
                  }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button 
              onClick={() => setCompleteDialogOpen(false)}
              variant="outlined"
              sx={{ borderRadius: 2 }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleComplete} 
              color="success" 
              variant="contained"
              disabled={!completeData.notes}
              sx={{
                background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #388e3c 0%, #2e7d32 100%)'
                },
                borderRadius: 2
              }}
            >
              Complete Appointment
            </Button>
          </DialogActions>
        </Dialog>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </DashboardLayout>
  );
};

export default Appointments;
