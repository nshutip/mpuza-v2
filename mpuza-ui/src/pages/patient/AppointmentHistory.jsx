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
  Container
} from '@mui/material';
import {
  Cancel as CancelIcon,
  Schedule as RescheduleIcon,
  Visibility as ViewIcon,
  Add as AddIcon
} from '@mui/icons-material';
import DashboardLayout from '../../layouts/Dashboard';
import { AuthContext } from '../../contexts/AuthContext';
import axiosInstance from '../../utils/axiosInstance';

const AppointmentHistory = () => {
  const { auth } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State for appointment actions
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [rescheduleDialogOpen, setRescheduleDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [actionAppointment, setActionAppointment] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [rescheduleData, setRescheduleData] = useState({ new_date: '', new_time: '', reason: '' });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchAppointments();
  }, []);

    const fetchAppointments = async () => {
      try {
      setLoading(true);
      const res = await axiosInstance.get('/appointments');
      setAppointments(res.data.appointments || []);
      } catch (err) {
        setError('Failed to load appointments.');
      } finally {
        setLoading(false);
      }
    };

  // New appointment lifecycle functions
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

  const openCancelDialog = (appointment) => {
    setActionAppointment(appointment);
    setCancelDialogOpen(true);
  };

  const openRescheduleDialog = (appointment) => {
    setActionAppointment(appointment);
    setRescheduleDialogOpen(true);
  };

  const openViewDialog = (appointment) => {
    setActionAppointment(appointment);
    setViewDialogOpen(true);
  };

  const canPerformAction = (status, action) => {
    switch (action) {
      case 'cancel':
        return status !== 'cancelled' && status !== 'completed';
      case 'reschedule':
        return status !== 'cancelled' && status !== 'completed';
      default:
        return false;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'confirmed':
        return 'info';
      case 'completed':
        return 'success';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTime = (timeString) => {
    return timeString;
  };

  if (loading) {
    return (
      <DashboardLayout title="My Appointments">
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography>Loading appointments...</Typography>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout 
      title="My Appointments"
      sidebarItems={[
        { label: 'Dashboard', path: '/patient/dashboard' },
        { label: 'Book Appointment', path: '/patient/book' },
        { label: 'My Appointments', path: '/patient/appointments' },
        { label: 'Self-Diagnosis', path: '/patient/diagnosis' },
        { label: 'Profile', path: '/patient/profile' },
      ]}
      userRole="patient"
    >
      <Container maxWidth="xl">
        <Box sx={{ py: 4 }}>
          {/* Header Section */}
          <Box sx={{ mb: 4, textAlign: 'center' }}>
            <Typography variant="h3" component="h1" sx={{ mb: 2, fontWeight: 'bold', color: '#2c3e50' }}>
              My Appointments
            </Typography>
            <Typography variant="h6" color="textSecondary" sx={{ mb: 3 }}>
              Manage and track your healthcare appointments
            </Typography>
            
            {/* Quick Action Button */}
            <Button
              variant="contained"
              size="large"
              startIcon={<AddIcon />}
              href="/patient/book"
              sx={{ 
                px: 4, 
                py: 1.5, 
                borderRadius: 3,
                textTransform: 'none',
                fontSize: '1.1rem',
                background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #388e3c 0%, #2e7d32 100%)',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 25px rgba(76, 175, 80, 0.3)'
                }
              }}
            >
              Book New Appointment
            </Button>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
              {error}
            </Alert>
          )}

      {appointments.length === 0 && !loading && (
            <Card sx={{ p: 6, textAlign: 'center', maxWidth: 600, mx: 'auto' }}>
              <Box sx={{ mb: 3 }}>
                <Typography variant="h4" color="textSecondary" sx={{ mb: 2 }}>
                  📅 No appointments yet
                </Typography>
                <Typography variant="body1" color="textSecondary" sx={{ mb: 4 }}>
                  You haven't scheduled any appointments yet. Book your first appointment to get started with your healthcare journey.
                </Typography>
                <Button 
                  variant="contained" 
                  color="success"
                  href="/patient/book"
                  size="large"
                  startIcon={<AddIcon />}
                  sx={{ 
                    px: 4, 
                    py: 1.5, 
                    borderRadius: 3,
                    background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #388e3c 0%, #2e7d32 100%)',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 8px 25px rgba(76, 175, 80, 0.3)'
                    }
                  }}
                >
                  Book Your First Appointment
                </Button>
              </Box>
            </Card>
          )}

          {appointments.length > 0 && (
            <>
              {/* Appointments Count */}
              <Box sx={{ mb: 3, textAlign: 'center' }}>
                <Typography variant="h6" color="textSecondary">
                  You have {appointments.length} appointment{appointments.length !== 1 ? 's' : ''} scheduled
                </Typography>
              </Box>

              {/* Appointments Grid */}
              <Grid container spacing={3}>
                {appointments.map((appointment) => (
                  <Grid item xs={12} md={6} lg={4} key={appointment.id}>
                    <Card 
                      elevation={0}
                      sx={{ 
                        height: '100%', 
                        background: 'linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%)',
                        border: '1px solid #e3f2fd',
                        borderRadius: '20px',
                        overflow: 'hidden',
                        position: 'relative',
                        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&:hover': {
                          transform: 'translateY(-8px)',
                          boxShadow: '0 20px 40px rgba(76, 175, 80, 0.15)',
                          borderColor: '#4caf50',
                          '& .appointment-header': {
                            background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                            color: 'white'
                          },
                          '& .status-chip': {
                            transform: 'scale(1.05)',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)'
                          }
                        }
                      }}
                    >
                      {/* Header with Date and Status */}
                      <Box 
                        className="appointment-header"
                        sx={{ 
                          background: 'linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%)',
                          p: 3,
                          position: 'relative',
                          transition: 'all 0.4s ease'
                        }}
                      >
                        {/* Date Badge */}
                        <Box sx={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'space-between',
                          mb: 2
                        }}>
                          <Box sx={{ 
                            background: 'rgba(255, 255, 255, 0.9)',
                            borderRadius: '12px',
                            px: 2,
                            py: 1,
                            textAlign: 'center',
                            minWidth: '80px'
                          }}>
                            <Typography variant="h4" sx={{ 
                              fontWeight: '800', 
                              color: '#2c3e50',
                              lineHeight: 1,
                              mb: 0.5
                            }}>
                              {new Date(appointment.appointment_date).getDate()}
                            </Typography>
                            <Typography variant="caption" sx={{ 
                              color: '#666',
                              fontWeight: '600',
                              textTransform: 'uppercase',
                              letterSpacing: '0.5px'
                            }}>
                              {new Date(appointment.appointment_date).toLocaleDateString('en-US', { month: 'short' })}
                            </Typography>
                          </Box>
                          
                          <Chip
                            label={appointment.status}
                            className="status-chip"
                            sx={{ 
                              fontWeight: '700',
                              fontSize: '0.75rem',
                              height: '28px',
                              background: (() => {
                                switch (appointment.status) {
                                  case 'pending':
                                    return 'rgba(255, 152, 0, 0.9)';
                                  case 'confirmed':
                                    return 'rgba(33, 150, 243, 0.9)';
                                  case 'completed':
                                    return 'rgba(76, 175, 80, 0.9)';
                                  case 'cancelled':
                                    return 'rgba(244, 67, 54, 0.9)';
                                  default:
                                    return 'rgba(158, 158, 158, 0.9)';
                                }
                              })(),
                              color: 'white',
                              border: '2px solid rgba(255, 255, 255, 0.3)',
                              transition: 'all 0.4s ease',
                              '& .MuiChip-label': {
                                color: 'white',
                                fontWeight: '700'
                              }
                            }}
                          />
                        </Box>
                        
                        {/* Time */}
                        <Typography variant="h6" sx={{ 
                          color: '#2c3e50',
                          fontWeight: '600',
                          textAlign: 'center'
                        }}>
                          🕐 {formatTime(appointment.appointment_time)}
                        </Typography>
                      </Box>

                      {/* Card Content */}
                      <CardContent sx={{ p: 3, pt: 2 }}>
                        {/* Doctor Section */}
                        <Box sx={{ 
                          mb: 3,
                          p: 2,
                          background: 'rgba(76, 175, 80, 0.05)',
                          borderRadius: '12px',
                          border: '1px solid rgba(76, 175, 80, 0.1)'
                        }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Box sx={{ 
                              width: '40px',
                              height: '40px',
                              borderRadius: '50%',
                              background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              mr: 2,
                              color: 'white',
                              fontWeight: 'bold',
                              fontSize: '1.2rem'
                            }}>
                              👨‍⚕️
                            </Box>
                            <Box>
                              <Typography variant="subtitle2" sx={{ 
                                color: '#666',
                                fontWeight: '600',
                                textTransform: 'uppercase',
                                fontSize: '0.7rem',
                                letterSpacing: '0.5px'
                              }}>
                                Doctor
                              </Typography>
                              <Typography variant="body1" sx={{ 
                                fontWeight: '700',
                                color: '#2c3e50',
                                fontSize: '1rem'
                              }}>
                                Dr. {appointment.Doctor?.user?.first_name} {appointment.Doctor?.user?.last_name}
                              </Typography>
                            </Box>
                          </Box>
                        </Box>

                        {/* Institution Section */}
                        <Box sx={{ 
                          mb: 3,
                          p: 2,
                          background: 'rgba(33, 150, 243, 0.05)',
                          borderRadius: '12px',
                          border: '1px solid rgba(33, 150, 243, 0.1)'
                        }}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Box sx={{ 
                              width: '40px',
                              height: '40px',
                              borderRadius: '50%',
                              background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              mr: 2,
                              color: 'white',
                              fontWeight: 'bold',
                              fontSize: '1.2rem'
                            }}>
                              🏥
                            </Box>
                            <Box>
                              <Typography variant="subtitle2" sx={{ 
                                color: '#666',
                                fontWeight: '600',
                                textTransform: 'uppercase',
                                fontSize: '0.7rem',
                                letterSpacing: '0.5px'
                              }}>
                                Institution
                              </Typography>
                              <Typography variant="body1" sx={{ 
                                fontWeight: '600',
                                color: '#2c3e50',
                                fontSize: '0.95rem'
                              }}>
                                {appointment.Institution?.name}
                              </Typography>
                            </Box>
                          </Box>
                        </Box>

                        {/* Purpose Section */}
                        {appointment.purpose && (
                          <Box sx={{ 
                            mb: 3,
                            p: 2,
                            background: 'rgba(255, 152, 0, 0.05)',
                            borderRadius: '12px',
                            border: '1px solid rgba(255, 152, 0, 0.1)'
                          }}>
                            <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                              <Box sx={{ 
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mr: 2,
                                color: 'white',
                                fontWeight: 'bold',
                                fontSize: '1.2rem',
                                flexShrink: 0
                              }}>
                                📝
                              </Box>
                              <Box sx={{ flex: 1 }}>
                                <Typography variant="subtitle2" sx={{ 
                                  color: '#666',
                                  fontWeight: '600',
                                  textTransform: 'uppercase',
                                  fontSize: '0.7rem',
                                  letterSpacing: '0.5px',
                                  mb: 0.5
                                }}>
                                  Purpose
                                </Typography>
                                <Typography variant="body2" sx={{ 
                                  color: '#2c3e50',
                                  fontSize: '0.9rem',
                                  lineHeight: 1.4
                                }}>
                                  {appointment.purpose}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                        )}

                        {/* Action Buttons */}
                        <Box sx={{ 
                          display: 'flex', 
                          gap: 1.5, 
                          justifyContent: 'center',
                          mt: 3,
                          pt: 2,
                          borderTop: '1px solid #f0f0f0'
                        }}>
                          <Tooltip title="View Details">
                            <IconButton
                              onClick={() => openViewDialog(appointment)}
                              sx={{ 
                                width: '44px',
                                height: '44px',
                                background: 'rgba(76, 175, 80, 0.1)',
                                color: '#4caf50',
                                border: '2px solid rgba(76, 175, 80, 0.2)',
                                '&:hover': { 
                                  background: 'rgba(76, 175, 80, 0.2)',
                                  transform: 'scale(1.1)',
                                  borderColor: '#4caf50'
                                },
                                transition: 'all 0.3s ease'
                              }}
                            >
                              <ViewIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          
                          {canPerformAction(appointment.status, 'cancel') && (
                            <Tooltip title="Cancel Appointment">
                              <IconButton
                                onClick={() => openCancelDialog(appointment)}
                                sx={{ 
                                  width: '44px',
                                  height: '44px',
                                  background: 'rgba(244, 67, 54, 0.1)',
                                  color: '#f44336',
                                  border: '2px solid rgba(244, 67, 54, 0.2)',
                                  '&:hover': { 
                                    background: 'rgba(244, 67, 54, 0.2)',
                                    transform: 'scale(1.1)',
                                    borderColor: '#f44336'
                                  },
                                  transition: 'all 0.3s ease'
                                }}
                              >
                                <CancelIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          
                          {canPerformAction(appointment.status, 'reschedule') && (
                            <Tooltip title="Reschedule Appointment">
                              <IconButton
                                onClick={() => openRescheduleDialog(appointment)}
                                sx={{ 
                                  width: '44px',
                                  height: '44px',
                                  background: 'rgba(255, 152, 0, 0.1)',
                                  color: '#ff9800',
                                  border: '2px solid rgba(255, 152, 0, 0.2)',
                                  '&:hover': { 
                                    background: 'rgba(255, 152, 0, 0.2)',
                                    transform: 'scale(1.1)',
                                    borderColor: '#ff9800'
                                  },
                                  transition: 'all 0.3s ease'
                                }}
                              >
                                <RescheduleIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </>
          )}
        </Box>
      </Container>

        {/* View Appointment Dialog */}
        <Dialog 
          open={viewDialogOpen} 
          onClose={() => setViewDialogOpen(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3,
              border: '2px solid #e8f0fe'
            }
          }}
        >
          <DialogTitle sx={{ 
            background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
            color: 'white',
            fontWeight: 'bold'
          }}>
            Appointment Details
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            {actionAppointment && (
              <Box>
                <Typography variant="h6" sx={{ mb: 2, color: '#2c3e50' }}>
                  📅 {formatDate(actionAppointment.appointment_date)} at {formatTime(actionAppointment.appointment_time)}
                </Typography>
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" color="textSecondary" gutterBottom sx={{ fontWeight: 'bold' }}>
                    👨‍⚕️ Doctor
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#2c3e50' }}>
                    Dr. {actionAppointment.Doctor?.user?.first_name} {actionAppointment.Doctor?.user?.last_name}
                  </Typography>
                </Box>
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" color="textSecondary" gutterBottom sx={{ fontWeight: 'bold' }}>
                    🏥 Institution
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#2c3e50' }}>
                    {actionAppointment.Institution?.name}
                  </Typography>
                </Box>
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" color="textSecondary" gutterBottom sx={{ fontWeight: 'bold' }}>
                    📊 Status
                  </Typography>
                  <Chip 
                    label={actionAppointment.status} 
                    color={getStatusColor(actionAppointment.status)}
                    size="small"
                  />
                </Box>
                
                {actionAppointment.purpose && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="textSecondary" gutterBottom sx={{ fontWeight: 'bold' }}>
                      📝 Purpose
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#2c3e50' }}>
                      {actionAppointment.purpose}
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 1 }}>
            <Button 
              onClick={() => setViewDialogOpen(false)}
              sx={{ 
                color: '#4caf50',
                fontWeight: 'bold',
                '&:hover': { backgroundColor: 'rgba(76, 175, 80, 0.1)' }
              }}
            >
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* Cancel Appointment Dialog */}
        <Dialog 
          open={cancelDialogOpen} 
          onClose={() => setCancelDialogOpen(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3,
              border: '2px solid #e8f0fe'
            }
          }}
        >
          <DialogTitle sx={{ 
            background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
            color: 'white',
            fontWeight: 'bold'
          }}>
            Cancel Appointment
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            <DialogContentText sx={{ mb: 3, color: '#2c3e50' }}>
              Are you sure you want to cancel this appointment? This action cannot be undone.
            </DialogContentText>
            <TextField
              fullWidth
              label="Reason for cancellation (optional)"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              multiline
              rows={3}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '&:hover fieldset': { borderColor: '#4caf50' },
                  '&.Mui-focused fieldset': { borderColor: '#4caf50' }
                }
              }}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 1 }}>
            <Button 
              onClick={() => setCancelDialogOpen(false)}
              sx={{ color: '#666' }}
            >
              Keep Appointment
            </Button>
            <Button 
              onClick={handleCancel}
              variant="contained"
              sx={{ 
                background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #d32f2f 0%, #c62828 100%)'
                }
              }}
            >
              Cancel Appointment
            </Button>
          </DialogActions>
        </Dialog>

        {/* Reschedule Appointment Dialog */}
        <Dialog 
          open={rescheduleDialogOpen} 
          onClose={() => setRescheduleDialogOpen(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3,
              border: '2px solid #e8f0fe'
            }
          }}
        >
          <DialogTitle sx={{ 
            background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
            color: 'white',
            fontWeight: 'bold'
          }}>
            Reschedule Appointment
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            <DialogContentText sx={{ mb: 3, color: '#2c3e50' }}>
              Please select a new date and time for your appointment.
            </DialogContentText>
            
            <Box sx={{ mb: 3 }}>
              <TextField
                fullWidth
                type="date"
                label="New Date"
                value={rescheduleData.new_date}
                onChange={(e) => setRescheduleData({ ...rescheduleData, new_date: e.target.value })}
                InputLabelProps={{ shrink: true }}
                sx={{
                  mb: 2,
                  '& .MuiOutlinedInput-root': {
                    '&:hover fieldset': { borderColor: '#4caf50' },
                    '&.Mui-focused fieldset': { borderColor: '#4caf50' }
                  }
                }}
              />
              <TextField
                fullWidth
                type="time"
                label="New Time"
                value={rescheduleData.new_time}
                onChange={(e) => setRescheduleData({ ...rescheduleData, new_time: e.target.value })}
                InputLabelProps={{ shrink: true }}
                sx={{
                  mb: 2,
                  '& .MuiOutlinedInput-root': {
                    '&:hover fieldset': { borderColor: '#4caf50' },
                    '&.Mui-focused fieldset': { borderColor: '#4caf50' }
                  }
                }}
              />
              <TextField
                fullWidth
                label="Reason for rescheduling (optional)"
                value={rescheduleData.reason}
                onChange={(e) => setRescheduleData({ ...rescheduleData, reason: e.target.value })}
                multiline
                rows={3}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '&:hover fieldset': { borderColor: '#4caf50' },
                    '&.Mui-focused fieldset': { borderColor: '#4caf50' }
                  }
                }}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 1 }}>
            <Button 
              onClick={() => setRescheduleDialogOpen(false)}
              sx={{ color: '#666' }}
            >
              Keep Current Time
            </Button>
            <Button 
              onClick={handleReschedule}
              variant="contained"
              sx={{ 
                background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #f57c00 0%, #ef6c00 100%)'
                }
              }}
            >
              Reschedule
            </Button>
          </DialogActions>
        </Dialog>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert 
            onClose={() => setSnackbar({ ...snackbar, open: false })} 
            severity={snackbar.severity}
            sx={{ 
              width: '100%',
              borderRadius: 2,
              '& .MuiAlert-icon': {
                color: snackbar.severity === 'success' ? '#4caf50' : undefined
              }
            }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
    </DashboardLayout>
  );
};

export default AppointmentHistory;
