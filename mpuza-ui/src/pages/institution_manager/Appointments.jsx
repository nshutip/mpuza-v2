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
  MenuItem
} from '@mui/material';
import {
  Visibility as ViewIcon,
  CheckCircle as ConfirmIcon,
  Cancel as CancelIcon,
  Schedule as RescheduleIcon,
  CheckCircleOutline as CompleteIcon
} from '@mui/icons-material';
import DashboardLayout from '../../layouts/Dashboard';
import { AuthContext } from '../../contexts/AuthContext';
import axiosInstance from '../../utils/axiosInstance';

const Appointments = () => {
  const { auth } = useContext(AuthContext);
  const user = auth?.user || auth;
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
    if (user?.institutionId) {
      fetchAppointments();
    }
  }, [user?.institutionId, statusFilter, dateFilter]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`/institution/${user.institutionId}/appointments`, {
        params: {
          status: statusFilter !== 'all' ? statusFilter : undefined,
          date: dateFilter || undefined
        }
      });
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
        return 'success';
      case 'pending':
        return 'warning';
      case 'completed':
        return 'info';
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
      <DashboardLayout title="Appointment Management">
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography>Loading appointments...</Typography>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Appointment Management">
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
          Appointment Management
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Status Filter</InputLabel>
                  <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    label="Status Filter"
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
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setStatusFilter('all');
                    setDateFilter('');
                  }}
                  fullWidth
                >
                  Clear Filters
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {appointments.length === 0 && !loading && (
          <Card sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" color="textSecondary" sx={{ mb: 2 }}>
              No appointments found
            </Typography>
            <Typography color="textSecondary">
              There are no appointments scheduled at this institution at the moment.
            </Typography>
          </Card>
        )}

        {appointments.length > 0 && (
          <Grid container spacing={3}>
            {appointments
              .filter(appointment => {
                if (statusFilter !== 'all' && appointment.status !== statusFilter) return false;
                if (dateFilter && appointment.appointment_date !== dateFilter) return false;
                return true;
              })
              .map((appointment) => (
                <Grid item xs={12} md={6} lg={4} key={appointment.id}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      {/* Appointment Header */}
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box>
                          <Typography variant="h6" component="h3" sx={{ mb: 1 }}>
                            {formatDate(appointment.appointment_date)}
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            {formatTime(appointment.appointment_time)}
                          </Typography>
                        </Box>
                        <Chip
                          label={appointment.status}
                          color={getStatusColor(appointment.status)}
                          size="small"
                        />
                      </Box>

                      <Divider sx={{ my: 2 }} />

                      {/* Patient Information */}
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                          Patient
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {appointment.Patient?.user?.first_name} {appointment.Patient?.user?.last_name}
                        </Typography>
                      </Box>

                      {/* Doctor Information */}
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                          Doctor
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          Dr. {appointment.Doctor?.user?.first_name} {appointment.Doctor?.user?.last_name}
                        </Typography>
                      </Box>

                      {/* Purpose */}
                      {appointment.purpose && (
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                            Purpose
                          </Typography>
                          <Typography variant="body2">
                            {appointment.purpose}
                          </Typography>
                        </Box>
                      )}

                      {/* Actions */}
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
                        <Tooltip title="View Details">
                          <IconButton 
                            onClick={() => openViewDialog(appointment)} 
                            size="small"
                            color="primary"
                          >
                            <ViewIcon />
                          </IconButton>
                        </Tooltip>

                        {canPerformAction(appointment, 'confirm') && (
                          <Tooltip title="Confirm Appointment">
                            <IconButton 
                              onClick={() => handleConfirm(appointment.id)} 
                              size="small"
                              color="success"
                            >
                              <ConfirmIcon />
                            </IconButton>
                          </Tooltip>
                        )}

                        {canPerformAction(appointment, 'cancel') && (
                          <Tooltip title="Cancel Appointment">
                            <IconButton 
                              onClick={() => openCancelDialog(appointment)} 
                              size="small"
                              color="error"
                            >
                              <CancelIcon />
                            </IconButton>
                          </Tooltip>
                        )}

                        {canPerformAction(appointment, 'reschedule') && (
                          <Tooltip title="Reschedule Appointment">
                            <IconButton 
                              onClick={() => openRescheduleDialog(appointment)} 
                              size="small"
                              color="warning"
                            >
                              <RescheduleIcon />
                            </IconButton>
                          </Tooltip>
                        )}

                        {canPerformAction(appointment, 'complete') && (
                          <Tooltip title="Complete Appointment">
                            <IconButton 
                              onClick={() => openCompleteDialog(appointment)} 
                              size="small"
                              color="info"
                            >
                              <CompleteIcon />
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

        {/* View Appointment Dialog */}
        <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>Appointment Details</DialogTitle>
          <DialogContent>
            {actionAppointment && (
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="textSecondary">Date</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatDate(actionAppointment.appointment_date)}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="textSecondary">Time</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatTime(actionAppointment.appointment_time)}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="textSecondary">Patient</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {actionAppointment.Patient?.user?.first_name} {actionAppointment.Patient?.user?.last_name}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="textSecondary">Doctor</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    Dr. {actionAppointment.Doctor?.user?.first_name} {actionAppointment.Doctor?.user?.last_name}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="textSecondary">Purpose</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {actionAppointment.purpose || 'No purpose specified'}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="textSecondary">Notes</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {actionAppointment.notes || 'No notes'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="textSecondary">Status</Typography>
                  <Chip
                    label={actionAppointment.status}
                    color={getStatusColor(actionAppointment.status)}
                    sx={{ mb: 2 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="textSecondary">Created</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatDate(actionAppointment.created_at)}
                  </Typography>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* Cancel Appointment Dialog */}
        <Dialog open={cancelDialogOpen} onClose={() => setCancelDialogOpen(false)}>
          <DialogTitle>Cancel Appointment</DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ mb: 2 }}>
              Are you sure you want to cancel this appointment? Please provide a reason.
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
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCancelDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCancel} color="error" variant="contained">
              Confirm Cancellation
            </Button>
          </DialogActions>
        </Dialog>

        {/* Reschedule Appointment Dialog */}
        <Dialog open={rescheduleDialogOpen} onClose={() => setRescheduleDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Reschedule Appointment</DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ mb: 2 }}>
              Select new date and time for this appointment.
            </DialogContentText>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="New Date"
                  type="date"
                  fullWidth
                  value={rescheduleData.new_date}
                  onChange={(e) => setRescheduleData({ ...rescheduleData, new_date: e.target.value })}
                  InputLabelProps={{ shrink: true }}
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
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRescheduleDialogOpen(false)}>Cancel</Button>
            <Button 
              onClick={handleReschedule} 
              color="primary" 
              variant="contained"
              disabled={!rescheduleData.new_date || !rescheduleData.new_time}
            >
              Reschedule
            </Button>
          </DialogActions>
        </Dialog>

        {/* Complete Appointment Dialog */}
        <Dialog open={completeDialogOpen} onClose={() => setCompleteDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>Complete Appointment</DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ mb: 2 }}>
              Please provide consultation details to complete this appointment.
            </DialogContentText>
            <Grid container spacing={2}>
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
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCompleteDialogOpen(false)}>Cancel</Button>
            <Button 
              onClick={handleComplete} 
              color="success" 
              variant="contained"
              disabled={!completeData.notes}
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
