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
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
  Chip,
  IconButton,
  Alert,
  Snackbar,
  Grid,
  Tooltip,
  DialogContentText,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Paper
} from '@mui/material';
import { 
  Visibility as ViewIcon, 
  Edit as EditIcon, 
  CheckCircle as ConfirmIcon,
  Cancel as CancelIcon,
  Schedule as RescheduleIcon,
  CheckCircleOutline as CompleteIcon,
  FilterList as FilterIcon,
  Clear as ClearIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  Person as PersonIcon,
  LocalHospital as HospitalIcon,
  MedicalServices as MedicalIcon
} from '@mui/icons-material';
import DashboardLayout from '../../layouts/Dashboard';
import { AuthContext } from '../../contexts/AuthContext';
import axiosInstance from '../../utils/axiosInstance';

const Appointments = () => {
  const { auth } = useContext(AuthContext);
  const user = auth?.user || auth;
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  
  // New state for appointment actions
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [rescheduleDialogOpen, setRescheduleDialogOpen] = useState(false);
  const [completeDialogOpen, setCompleteDialogOpen] = useState(false);
  const [actionAppointment, setActionAppointment] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [rescheduleData, setRescheduleData] = useState({ new_date: '', new_time: '', reason: '' });
  const [completeData, setCompleteData] = useState({ notes: '', diagnosis: '', prescription: '' });

  useEffect(() => {
    if (user?.institutionId) {
      fetchAppointments();
    }
  }, [user?.institutionId, statusFilter, dateFilter]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`/institutions/${user.institutionId}/appointments`, {
        params: {
          status: statusFilter !== 'all' ? statusFilter : undefined,
          date: dateFilter || undefined
        }
      });
      setAppointments(response.data.appointments || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      setSnackbar({
        open: true,
        message: 'Failed to fetch appointments',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleView = (appointment) => {
    setSelectedAppointment(appointment);
    setDialogOpen(true);
  };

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
    if (!actionAppointment || !cancelReason.trim()) return;
    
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
    if (!actionAppointment || !rescheduleData.new_date || !rescheduleData.new_time) return;
    
    try {
      await axiosInstance.patch(`/appointments/${actionAppointment.id}/reschedule`, {
        new_date: rescheduleData.new_date,
        new_time: rescheduleData.new_time,
        reason: rescheduleData.reason
      });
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
    if (!actionAppointment) return;
    
    try {
      await axiosInstance.patch(`/appointments/${actionAppointment.id}/complete`, {
        notes: completeData.notes,
        diagnosis: completeData.diagnosis,
        prescription: completeData.prescription
      });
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

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      await axiosInstance.patch(`/appointments/${appointmentId}/status`, { status: newStatus });
      setSnackbar({
        open: true,
        message: 'Appointment status updated successfully',
        severity: 'success'
      });
      fetchAppointments();
    } catch (error) {
      console.error('Error updating appointment status:', error);
      setSnackbar({
        open: true,
        message: 'Failed to update appointment status',
        severity: 'error'
      });
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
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

  const clearFilters = () => {
    setStatusFilter('all');
    setDateFilter('');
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

  if (loading) {
    return (
      <DashboardLayout title="Appointments Management">
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography>Loading appointments...</Typography>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout 
      title="Appointment Management"
      sidebarItems={[
        { label: 'Dashboard', path: '/institution-admin/dashboard' },
        { label: 'Staff Management', path: '/institution-admin/staff' },
        { label: 'Doctors', path: '/institution-admin/doctors' },
        { label: 'Services', path: '/institution-admin/services' },
        { label: 'Appointments', path: '/institution-admin/appointments' },
        { label: 'Patients', path: '/institution-admin/patients' },
        { label: 'Reports', path: '/institution-admin/reports' },
        { label: 'Settings', path: '/institution-admin/settings' },
      ]}
      userRole="institution_admin"
    >
      <Box sx={{ p: 3 }}>
        {/* Enhanced Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ 
            color: '#2c3e50', 
            fontWeight: '700', 
            mb: 2,
            display: 'flex',
            alignItems: 'center'
          }}>
            <CalendarIcon sx={{ mr: 2, color: '#4caf50' }} />
            Appointment Management
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Manage and monitor all appointments within your institution
          </Typography>
        </Box>

        {/* Enhanced Filters Card */}
        <Card sx={{ 
          mb: 4, 
          borderRadius: 3, 
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          background: 'linear-gradient(135deg, #f8f9ff 0%, #e8f0fe 100%)',
          border: '2px solid #e3f2fd'
        }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ 
              color: '#2c3e50', 
              fontWeight: '600', 
              mb: 3,
              display: 'flex',
              alignItems: 'center'
            }}>
              <FilterIcon sx={{ mr: 1, color: '#4caf50' }} />
              Filter Appointments
            </Typography>
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    label="Status"
                  >
                    <MenuItem value="all">All Statuses</MenuItem>
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="confirmed">Confirmed</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                    <MenuItem value="cancelled">Cancelled</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  type="date"
                  label="Date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Button
                  variant="outlined"
                  startIcon={<ClearIcon />}
                  onClick={clearFilters}
                  sx={{
                    borderColor: '#f44336',
                    color: '#f44336',
                    '&:hover': {
                      borderColor: '#d32f2f',
                      backgroundColor: 'rgba(244, 67, 54, 0.1)'
                    }
                  }}
                >
                  Clear Filters
                </Button>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="body2" color="textSecondary">
                  Total: {appointments.length} appointments
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Enhanced Appointments Table */}
        <Card sx={{ 
          borderRadius: 3, 
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          overflow: 'hidden'
        }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)' }}>
                  <TableCell sx={{ color: 'white', fontWeight: '600' }}>Patient</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: '600' }}>Doctor</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: '600' }}>Date & Time</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: '600' }}>Service</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: '600' }}>Status</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: '600' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {appointments
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((appointment) => (
                  <TableRow 
                    key={appointment.id}
                    sx={{ 
                      '&:hover': { 
                        backgroundColor: 'rgba(76, 175, 80, 0.02)',
                        transform: 'scale(1.01)',
                        transition: 'all 0.2s ease'
                      }
                    }}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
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
                          <Typography variant="subtitle2" sx={{ fontWeight: '600' }}>
                            {appointment.Patient?.user?.first_name || 'Unknown'} {appointment.Patient?.user?.last_name || 'Patient'}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            ID: {appointment.patient_id}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar
                          sx={{
                            width: 40,
                            height: 40,
                            background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
                            mr: 2,
                            fontSize: '1rem'
                          }}
                        >
                          <HospitalIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: '600' }}>
                            Dr. {appointment.Doctor?.user?.first_name || 'Unknown'} {appointment.Doctor?.user?.last_name || 'Doctor'}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            ID: {appointment.doctor_id}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: '600' }}>
                          {formatDate(appointment.appointment_date)}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {formatTime(appointment.appointment_time)}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <MedicalIcon sx={{ mr: 1, color: '#4caf50' }} />
                        <Typography variant="body2">
                          {appointment.InstitutionService?.Service?.name || 'General Consultation'}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={appointment.status || 'pending'}
                        size="small"
                        sx={{
                          background: getStatusColor(appointment.status || 'pending'),
                          color: 'white',
                          fontWeight: '600',
                          minWidth: 80
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Tooltip title="View Details">
                          <IconButton
                            size="small"
                            onClick={() => handleView(appointment)}
                            sx={{ 
                              color: '#2196f3',
                              '&:hover': { backgroundColor: 'rgba(33, 150, 243, 0.1)' }
                            }}
                          >
                            <ViewIcon />
                          </IconButton>
                        </Tooltip>
                        {appointment.status === 'pending' && (
                          <Tooltip title="Confirm Appointment">
                            <IconButton
                              size="small"
                              onClick={() => handleConfirm(appointment.id)}
                              sx={{ 
                                color: '#4caf50',
                                '&:hover': { backgroundColor: 'rgba(76, 175, 80, 0.1)' }
                              }}
                            >
                              <ConfirmIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                        {appointment.status === 'pending' || appointment.status === 'confirmed' ? (
                          <>
                            <Tooltip title="Cancel Appointment">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setActionAppointment(appointment);
                                  setCancelDialogOpen(true);
                                }}
                                sx={{ 
                                  color: '#f44336',
                                  '&:hover': { backgroundColor: 'rgba(244, 67, 54, 0.1)' }
                                }}
                              >
                                <CancelIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Reschedule Appointment">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setActionAppointment(appointment);
                                  setRescheduleDialogOpen(true);
                                }}
                                sx={{ 
                                  color: '#ff9800',
                                  '&:hover': { backgroundColor: 'rgba(255, 152, 0, 0.1)' }
                                }}
                              >
                                <RescheduleIcon />
                              </IconButton>
                            </Tooltip>
                          </>
                        ) : null}
                        {appointment.status === 'confirmed' && (
                          <Tooltip title="Complete Appointment">
                            <IconButton
                              size="small"
                              onClick={() => {
                                setActionAppointment(appointment);
                                setCompleteDialogOpen(true);
                              }}
                              sx={{ 
                                color: '#4caf50',
                                '&:hover': { backgroundColor: 'rgba(76, 175, 80, 0.1)' }
                              }}
                            >
                              <CompleteIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={appointments.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(event, newPage) => setPage(newPage)}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(parseInt(event.target.value, 10));
              setPage(0);
            }}
          />
        </Card>

        {/* Enhanced View Dialog */}
        <Dialog 
          open={dialogOpen} 
          onClose={() => setDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle sx={{ 
            background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
            color: 'white',
            display: 'flex',
            alignItems: 'center'
          }}>
            <CalendarIcon sx={{ mr: 1 }} />
            Appointment Details
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            {selectedAppointment && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" sx={{ mb: 2, color: '#2c3e50' }}>
                    Patient Information
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)' }}>
                          <PersonIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={`${selectedAppointment.Patient?.user?.first_name || 'Unknown'} ${selectedAppointment.Patient?.user?.last_name || 'Patient'}`}
                        secondary={`ID: ${selectedAppointment.patient_id}`}
                      />
                    </ListItem>
                  </List>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" sx={{ mb: 2, color: '#2c3e50' }}>
                    Doctor Information
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)' }}>
                          <HospitalIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={`Dr. ${selectedAppointment.Doctor?.user?.first_name || 'Unknown'} ${selectedAppointment.Doctor?.user?.last_name || 'Doctor'}`}
                        secondary={`ID: ${selectedAppointment.doctor_id}`}
                      />
                    </ListItem>
                  </List>
                </Grid>
                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="h6" sx={{ mb: 2, color: '#2c3e50' }}>
                    Appointment Details
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <CalendarIcon sx={{ mr: 1, color: '#4caf50' }} />
                        <Typography variant="body1">
                          <strong>Date:</strong> {formatDate(selectedAppointment.appointment_date)}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <TimeIcon sx={{ mr: 1, color: '#4caf50' }} />
                        <Typography variant="body1">
                          <strong>Time:</strong> {formatTime(selectedAppointment.appointment_time)}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <MedicalIcon sx={{ mr: 1, color: '#4caf50' }} />
                        <Typography variant="body1">
                          <strong>Service:</strong> {selectedAppointment.InstitutionService?.Service?.name || 'General Consultation'}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Chip
                          label={selectedAppointment.status || 'pending'}
                          size="small"
                          sx={{
                            background: getStatusColor(selectedAppointment.status || 'pending'),
                            color: 'white',
                            fontWeight: '600'
                          }}
                        />
                      </Box>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions>
            <Button 
              onClick={() => setDialogOpen(false)}
              sx={{ color: '#666' }}
            >
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* Enhanced Cancel Dialog */}
        <Dialog 
          open={cancelDialogOpen} 
          onClose={() => setCancelDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ 
            background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
            color: 'white',
            display: 'flex',
            alignItems: 'center'
          }}>
            <CancelIcon sx={{ mr: 1 }} />
            Cancel Appointment
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            <DialogContentText sx={{ mb: 2 }}>
              Are you sure you want to cancel this appointment? Please provide a reason.
            </DialogContentText>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Cancellation Reason"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Please provide a reason for cancellation..."
            />
          </DialogContent>
          <DialogActions>
            <Button 
              onClick={() => setCancelDialogOpen(false)}
              sx={{ color: '#666' }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleCancel}
              variant="contained"
              disabled={!cancelReason.trim()}
              sx={{
                background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #d32f2f 0%, #c62828 100%)'
                }
              }}
            >
              Confirm Cancellation
            </Button>
          </DialogActions>
        </Dialog>

        {/* Enhanced Reschedule Dialog */}
        <Dialog 
          open={rescheduleDialogOpen} 
          onClose={() => setRescheduleDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ 
            background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
            color: 'white',
            display: 'flex',
            alignItems: 'center'
          }}>
            <RescheduleIcon sx={{ mr: 1 }} />
            Reschedule Appointment
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="New Date"
                  value={rescheduleData.new_date}
                  onChange={(e) => setRescheduleData({...rescheduleData, new_date: e.target.value})}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="time"
                  label="New Time"
                  value={rescheduleData.new_time}
                  onChange={(e) => setRescheduleData({...rescheduleData, new_time: e.target.value})}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Reschedule Reason"
                  value={rescheduleData.reason}
                  onChange={(e) => setRescheduleData({...rescheduleData, reason: e.target.value})}
                  placeholder="Please provide a reason for rescheduling..."
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button 
              onClick={() => setRescheduleDialogOpen(false)}
              sx={{ color: '#666' }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleReschedule}
              variant="contained"
              disabled={!rescheduleData.new_date || !rescheduleData.new_time}
              sx={{
                background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #f57c00 0%, #ef6c00 100%)'
                }
              }}
            >
              Confirm Reschedule
            </Button>
          </DialogActions>
        </Dialog>

        {/* Enhanced Complete Dialog */}
        <Dialog 
          open={completeDialogOpen} 
          onClose={() => setCompleteDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle sx={{ 
            background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
            color: 'white',
            display: 'flex',
            alignItems: 'center'
          }}>
            <CompleteIcon sx={{ mr: 1 }} />
            Complete Appointment
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Notes"
                  value={completeData.notes}
                  onChange={(e) => setCompleteData({...completeData, notes: e.target.value})}
                  placeholder="Enter appointment notes..."
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Diagnosis"
                  value={completeData.diagnosis}
                  onChange={(e) => setCompleteData({...completeData, diagnosis: e.target.value})}
                  placeholder="Enter diagnosis..."
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Prescription"
                  value={completeData.prescription}
                  onChange={(e) => setCompleteData({...completeData, prescription: e.target.value})}
                  placeholder="Enter prescription..."
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button 
              onClick={() => setCompleteDialogOpen(false)}
              sx={{ color: '#666' }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleComplete}
              variant="contained"
              sx={{
                background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #388e3c 0%, #2e7d32 100%)'
                }
              }}
            >
              Complete Appointment
            </Button>
          </DialogActions>
        </Dialog>

        {/* Enhanced Snackbar */}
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

export default Appointments;
