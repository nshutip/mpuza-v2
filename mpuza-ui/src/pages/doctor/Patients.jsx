import React, { useState, useEffect, useContext } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  InputAdornment,
  Chip,
  Avatar,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  IconButton,
  Tooltip,
  Divider,
  Alert,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Visibility as ViewIcon,
  MedicalServices as MedicalIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  CalendarToday as CalendarIcon
} from '@mui/icons-material';
import DashboardLayout from '../../layouts/Dashboard';
import { AuthContext } from '../../contexts/AuthContext';
import axiosInstance from '../../utils/axiosInstance';

const Patients = () => {
  const { auth } = useContext(AuthContext);
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    filterPatients();
  }, [searchTerm, statusFilter, patients]);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/appointments');
      const appointments = response.data.appointments || [];
      
      // Extract unique patients from appointments
      const patientMap = new Map();
      appointments.forEach(appointment => {
        if (appointment.Patient && appointment.Patient.user) {
          const patientId = appointment.Patient.id;
          if (!patientMap.has(patientId)) {
            patientMap.set(patientId, {
              id: patientId,
              user: appointment.Patient.user,
              appointments: [],
              lastVisit: null,
              totalVisits: 0,
              status: 'active'
            });
          }
          
          const patient = patientMap.get(patientId);
          patient.appointments.push(appointment);
          patient.totalVisits++;
          
          const visitDate = new Date(appointment.appointment_date);
          if (!patient.lastVisit || visitDate > new Date(patient.lastVisit)) {
            patient.lastVisit = appointment.appointment_date;
          }
        }
      });
      
      const patientsList = Array.from(patientMap.values());
      setPatients(patientsList);
      setFilteredPatients(patientsList);
    } catch (err) {
      setError('Failed to load patients');
      console.error('Error fetching patients:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterPatients = () => {
    let filtered = patients;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(patient => 
        patient.user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.user.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(patient => patient.status === statusFilter);
    }

    setFilteredPatients(filtered);
  };

  const handleViewPatient = (patient) => {
    setSelectedPatient(patient);
    setViewDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setViewDialogOpen(false);
    setSelectedPatient(null);
    setActiveTab(0);
  };

  const getPatientStatusColor = (status) => {
    switch (status) {
      case 'active':
        return '#4caf50';
      case 'inactive':
        return '#f44336';
      default:
        return '#9e9e9e';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getAppointmentStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return '#ff9800';
      case 'confirmed':
        return '#2196f3';
      case 'completed':
        return '#4caf50';
      case 'cancelled':
        return '#f44336';
      default:
        return '#9e9e9e';
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Patient Records">
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography>Loading patients...</Typography>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Patient Records">
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: '700', color: '#2c3e50', mb: 2 }}>
            Patient Records
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Manage and view your patient information, medical history, and appointment records
          </Typography>
        </Box>

        {/* Search and Filters */}
        <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <CardContent sx={{ p: 3 }}>
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  placeholder="Search patients by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: '#666' }} />
                      </InputAdornment>
                    ),
                  }}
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
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    label="Status"
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="all">All Patients</MenuItem>
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <Typography variant="body2" color="textSecondary" sx={{ textAlign: 'center' }}>
                  {filteredPatients.length} patient{filteredPatients.length !== 1 ? 's' : ''} found
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Patients List */}
        {error ? (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        ) : (
          <Grid container spacing={3}>
            {filteredPatients.map((patient) => (
              <Grid item xs={12} md={6} lg={4} key={patient.id}>
                <Card 
                  sx={{ 
                    height: '100%',
                    borderRadius: 3,
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 8px 30px rgba(76, 175, 80, 0.15)',
                    }
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    {/* Patient Header */}
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Avatar
                        sx={{
                          width: 60,
                          height: 60,
                          background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                          mr: 2,
                          fontSize: '1.5rem'
                        }}
                      >
                        {patient.user.first_name?.[0]}{patient.user.last_name?.[0]}
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h6" sx={{ fontWeight: '700', color: '#2c3e50' }}>
                          {patient.user.first_name} {patient.user.last_name}
                        </Typography>
                        <Chip
                          label={patient.status}
                          size="small"
                          sx={{
                            background: getPatientStatusColor(patient.status),
                            color: 'white',
                            fontWeight: '600',
                            mt: 0.5
                          }}
                        />
                      </Box>
                    </Box>

                    {/* Patient Info */}
                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <EmailIcon sx={{ fontSize: '1rem', color: '#666', mr: 1 }} />
                        <Typography variant="body2" color="textSecondary">
                          {patient.user.email}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <CalendarIcon sx={{ fontSize: '1rem', color: '#666', mr: 1 }} />
                        <Typography variant="body2" color="textSecondary">
                          Last Visit: {formatDate(patient.lastVisit)}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <MedicalIcon sx={{ fontSize: '1rem', color: '#666', mr: 1 }} />
                        <Typography variant="body2" color="textSecondary">
                          Total Visits: {patient.totalVisits}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Action Buttons */}
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<ViewIcon />}
                        onClick={() => handleViewPatient(patient)}
                        sx={{
                          background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #388e3c 0%, #2e7d32 100%)'
                          }
                        }}
                      >
                        View Details
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {filteredPatients.length === 0 && !loading && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="textSecondary" sx={{ mb: 2 }}>
              No patients found
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Start seeing patients to build your patient list'
              }
            </Typography>
          </Box>
        )}
      </Box>

      {/* Patient Detail Dialog */}
      <Dialog
        open={viewDialogOpen}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        {selectedPatient && (
          <>
            <DialogTitle sx={{ 
              background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
              color: 'white',
              borderRadius: '12px 12px 0 0'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar
                  sx={{
                    width: 50,
                    height: 50,
                    background: 'rgba(255,255,255,0.2)',
                    mr: 2
                  }}
                >
                  {selectedPatient.user.first_name?.[0]}{selectedPatient.user.last_name?.[0]}
                </Avatar>
                <Box>
                  <Typography variant="h6">
                    {selectedPatient.user.first_name} {selectedPatient.user.last_name}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Patient ID: {selectedPatient.id}
                  </Typography>
                </Box>
              </Box>
            </DialogTitle>
            
            <DialogContent sx={{ p: 0 }}>
              <Tabs 
                value={activeTab} 
                onChange={(e, newValue) => setActiveTab(newValue)}
                sx={{ borderBottom: 1, borderColor: 'divider', px: 3, pt: 2 }}
              >
                <Tab label="Overview" />
                <Tab label="Appointments" />
                <Tab label="Medical History" />
              </Tabs>

              <Box sx={{ p: 3 }}>
                {activeTab === 0 && (
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="h6" sx={{ mb: 2, color: '#2c3e50' }}>
                        Personal Information
                      </Typography>
                      <List dense>
                        <ListItem>
                          <ListItemAvatar>
                            <PersonIcon sx={{ color: '#4caf50' }} />
                          </ListItemAvatar>
                          <ListItemText
                            primary="Full Name"
                            secondary={`${selectedPatient.user.first_name} ${selectedPatient.user.last_name}`}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemAvatar>
                            <EmailIcon sx={{ color: '#4caf50' }} />
                          </ListItemAvatar>
                          <ListItemText
                            primary="Email"
                            secondary={selectedPatient.user.email}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemAvatar>
                            <CalendarIcon sx={{ color: '#4caf50' }} />
                          </ListItemAvatar>
                          <ListItemText
                            primary="Last Visit"
                            secondary={formatDate(selectedPatient.lastVisit)}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemAvatar>
                            <MedicalIcon sx={{ color: '#4caf50' }} />
                          </ListItemAvatar>
                          <ListItemText
                            primary="Total Visits"
                            secondary={selectedPatient.totalVisits}
                          />
                        </ListItem>
                      </List>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="h6" sx={{ mb: 2, color: '#2c3e50' }}>
                        Quick Stats
                      </Typography>
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Card sx={{ p: 2, textAlign: 'center', background: 'rgba(76, 175, 80, 0.1)' }}>
                            <Typography variant="h4" sx={{ color: '#4caf50', fontWeight: '700' }}>
                              {selectedPatient.totalVisits}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              Total Visits
                            </Typography>
                          </Card>
                        </Grid>
                        <Grid item xs={6}>
                          <Card sx={{ p: 2, textAlign: 'center', background: 'rgba(33, 150, 243, 0.1)' }}>
                            <Typography variant="h4" sx={{ color: '#2196f3', fontWeight: '700' }}>
                              {selectedPatient.appointments.filter(apt => apt.status === 'completed').length}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              Completed
                            </Typography>
                          </Card>
                        </Grid>
                      </Grid>
                    </Grid>
                  </Grid>
                )}

                {activeTab === 1 && (
                  <Box>
                    <Typography variant="h6" sx={{ mb: 2, color: '#2c3e50' }}>
                      Appointment History
                    </Typography>
                    <List>
                      {selectedPatient.appointments
                        .sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date))
                        .map((appointment, index) => (
                        <ListItem key={appointment.id} sx={{ border: '1px solid #e0e0e0', borderRadius: 2, mb: 1 }}>
                          <ListItemAvatar>
                            <ScheduleIcon sx={{ color: '#4caf50' }} />
                          </ListItemAvatar>
                          <ListItemText
                            primary={`${formatDate(appointment.appointment_date)} at ${appointment.appointment_time}`}
                            secondary={`Service: ${appointment.InstitutionService?.Service?.name || 'General Consultation'} | Institution: ${appointment.Institution?.name || 'Unknown'}`}
                          />
                          <Chip
                            label={appointment.status}
                            size="small"
                            sx={{
                              background: getAppointmentStatusColor(appointment.status),
                              color: 'white',
                              fontWeight: '600'
                            }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                )}

                {activeTab === 2 && (
                  <Box>
                    <Typography variant="h6" sx={{ mb: 2, color: '#2c3e50' }}>
                      Medical History
                    </Typography>
                    <Typography variant="body2" color="textSecondary" sx={{ textAlign: 'center', py: 4 }}>
                      Medical history and records will be available here once implemented.
                      <br />
                      This will include diagnoses, prescriptions, and treatment notes.
                    </Typography>
                  </Box>
                )}
              </Box>
            </DialogContent>
            
            <DialogActions sx={{ p: 3, pt: 0 }}>
              <Button onClick={handleCloseDialog} variant="outlined">
                Close
              </Button>
            </DialogActions>
          </>
        )}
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
    </DashboardLayout>
  );
};

export default Patients;
