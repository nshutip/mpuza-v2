import React, { useState, useEffect, useContext } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  InputAdornment,
  Button,
  Grid,
  Chip,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  IconButton,
  Tooltip,
  Alert,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  MedicalServices as MedicalIcon,
  Person as PersonIcon,
  CalendarToday as CalendarIcon,
  Description as DescriptionIcon,
  LocalHospital as HospitalIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import DashboardLayout from '../../layouts/Dashboard';
import { AuthContext } from '../../contexts/AuthContext';
import axiosInstance from '../../utils/axiosInstance';

const MedicalRecords = () => {
  const { auth } = useContext(AuthContext);
  const [patients, setPatients] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [addRecordDialogOpen, setAddRecordDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  
  // Form state for new medical record
  const [recordForm, setRecordForm] = useState({
    patient_id: '',
    diagnosis: '',
    symptoms: '',
    treatment: '',
    prescription: '',
    notes: '',
    follow_up_date: ''
  });

  useEffect(() => {
    fetchMedicalData();
  }, []);

  useEffect(() => {
    filterPatients();
  }, [searchTerm, patients]);

  const fetchMedicalData = async () => {
    try {
      setLoading(true);
      
      // Fetch appointments to get patient data
      const appointmentsResponse = await axiosInstance.get('/appointments');
      const appointments = appointmentsResponse.data.appointments || [];
      
      // Extract unique patients
      const patientMap = new Map();
      appointments.forEach(appointment => {
        if (appointment.Patient && appointment.Patient.user) {
          const patientId = appointment.Patient.id;
          if (!patientMap.has(patientId)) {
            patientMap.set(patientId, {
              id: patientId,
              user: appointment.Patient.user,
              appointments: [],
              medicalRecords: []
            });
          }
          
          const patient = patientMap.get(patientId);
          patient.appointments.push(appointment);
        }
      });
      
      const patientsList = Array.from(patientMap.values());
      setPatients(patientsList);
      setFilteredPatients(patientsList);
      
      // For now, we'll create mock medical records since the backend doesn't have them yet
      // In a real implementation, this would come from a medical records API
      const mockRecords = patientsList.map(patient => ({
        id: `record_${patient.id}`,
        patient_id: patient.id,
        patient_name: `${patient.user.first_name} ${patient.user.last_name}`,
        diagnosis: 'General consultation',
        symptoms: 'Routine checkup',
        treatment: 'Health assessment',
        prescription: 'None required',
        notes: 'Patient appears healthy. Recommended annual checkup.',
        created_at: new Date().toISOString(),
        follow_up_date: null,
        doctor_notes: 'Patient is in good health condition.'
      }));
      
      setMedicalRecords(mockRecords);
      
    } catch (err) {
      setError('Failed to load medical data');
      console.error('Error fetching medical data:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterPatients = () => {
    let filtered = patients;

    if (searchTerm) {
      filtered = filtered.filter(patient => 
        patient.user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.user.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredPatients(filtered);
  };

  const handleViewPatient = (patient) => {
    setSelectedPatient(patient);
    setViewDialogOpen(true);
  };

  const handleAddRecord = (patient) => {
    setRecordForm({
      patient_id: patient.id,
      diagnosis: '',
      symptoms: '',
      treatment: '',
      prescription: '',
      notes: '',
      follow_up_date: ''
    });
    setAddRecordDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setViewDialogOpen(false);
    setAddRecordDialogOpen(false);
    setSelectedPatient(null);
    setActiveTab(0);
  };

  const handleSubmitRecord = async () => {
    try {
      // In a real implementation, this would save to the backend
      const newRecord = {
        id: `record_${Date.now()}`,
        patient_id: recordForm.patient_id,
        patient_name: selectedPatient ? `${selectedPatient.user.first_name} ${selectedPatient.user.lastName}` : 'Unknown',
        diagnosis: recordForm.diagnosis,
        symptoms: recordForm.symptoms,
        treatment: recordForm.treatment,
        prescription: recordForm.prescription,
        notes: recordForm.notes,
        created_at: new Date().toISOString(),
        follow_up_date: recordForm.follow_up_date,
        doctor_notes: recordForm.notes
      };
      
      setMedicalRecords([...medicalRecords, newRecord]);
      
      setSnackbar({
        open: true,
        message: 'Medical record added successfully',
        severity: 'success'
      });
      
      setAddRecordDialogOpen(false);
      setRecordForm({
        patient_id: '',
        diagnosis: '',
        symptoms: '',
        treatment: '',
        prescription: '',
        notes: '',
        follow_up_date: ''
      });
      
    } catch (err) {
      setSnackbar({
        open: true,
        message: 'Failed to add medical record',
        severity: 'error'
      });
      console.error('Error adding medical record:', err);
    }
  };

  const getPatientMedicalRecords = (patientId) => {
    return medicalRecords.filter(record => record.patient_id === patientId);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not scheduled';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusColor = (status) => {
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
      <DashboardLayout title="Medical Records">
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography>Loading medical records...</Typography>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Medical Records">
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: '700', color: '#2c3e50', mb: 2 }}>
            Medical Records
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Access and manage patient medical history, diagnoses, and treatment records
          </Typography>
        </Box>

        {/* Quick Stats */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={3}>
            <Card sx={{ 
              p: 3, 
              textAlign: 'center',
              background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
              color: 'white'
            }}>
              <MedicalIcon sx={{ fontSize: '2.5rem', mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: '700', mb: 1 }}>
                {patients.length}
              </Typography>
              <Typography variant="body2">
                Total Patients
              </Typography>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Card sx={{ 
              p: 3, 
              textAlign: 'center',
              background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
              color: 'white'
            }}>
              <DescriptionIcon sx={{ fontSize: '2.5rem', mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: '700', mb: 1 }}>
                {medicalRecords.length}
              </Typography>
              <Typography variant="body2">
                Medical Records
              </Typography>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Card sx={{ 
              p: 3, 
              textAlign: 'center',
              background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
              color: 'white'
            }}>
              <CalendarIcon sx={{ fontSize: '2.5rem', mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: '700', mb: 1 }}>
                {medicalRecords.filter(record => record.follow_up_date).length}
              </Typography>
              <Typography variant="body2">
                Follow-ups Scheduled
              </Typography>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Card sx={{ 
              p: 3, 
              textAlign: 'center',
              background: 'linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%)',
              color: 'white'
            }}>
              <CheckIcon sx={{ fontSize: '2.5rem', mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: '700', mb: 1 }}>
                {patients.filter(p => p.appointments.some(apt => apt.status === 'completed')).length}
              </Typography>
              <Typography variant="body2">
                Patients Seen
              </Typography>
            </Card>
          </Grid>
        </Grid>

        {/* Search and Actions */}
        <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <CardContent sx={{ p: 3 }}>
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} md={8}>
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
              <Grid item xs={12} md={4}>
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
            {filteredPatients.map((patient) => {
              const patientRecords = getPatientMedicalRecords(patient.id);
              return (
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
                            label={`${patientRecords.length} records`}
                            size="small"
                            sx={{
                              background: '#2196f3',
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
                          <MedicalIcon sx={{ fontSize: '1rem', color: '#666', mr: 1 }} />
                          <Typography variant="body2" color="textSecondary">
                            Records: {patientRecords.length}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <CalendarIcon sx={{ fontSize: '1rem', color: '#666', mr: 1 }} />
                          <Typography variant="body2" color="textSecondary">
                            Last Visit: {formatDate(patient.appointments[patient.appointments.length - 1]?.appointment_date)}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <HospitalIcon sx={{ fontSize: '1rem', color: '#666', mr: 1 }} />
                          <Typography variant="body2" color="textSecondary">
                            Total Visits: {patient.appointments.length}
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
                          View Records
                        </Button>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<AddIcon />}
                          onClick={() => handleAddRecord(patient)}
                          sx={{
                            borderColor: '#2196f3',
                            color: '#2196f3',
                            '&:hover': {
                              borderColor: '#1976d2',
                              backgroundColor: 'rgba(33, 150, 243, 0.1)'
                            }
                          }}
                        >
                          Add Record
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}

        {filteredPatients.length === 0 && !loading && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="textSecondary" sx={{ mb: 2 }}>
              No patients found
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {searchTerm 
                ? 'Try adjusting your search'
                : 'Start seeing patients to build your medical records'
              }
            </Typography>
          </Box>
        )}
      </Box>

      {/* Patient Medical Records Dialog */}
      <Dialog
        open={viewDialogOpen}
        onClose={handleCloseDialog}
        maxWidth="lg"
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
                    Medical Records & History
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
                <Tab label="Medical Records" />
                <Tab label="Appointment History" />
                <Tab label="Patient Overview" />
              </Tabs>

              <Box sx={{ p: 3 }}>
                {activeTab === 0 && (
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                      <Typography variant="h6" sx={{ color: '#2c3e50', fontWeight: '700' }}>
                        Medical Records ({getPatientMedicalRecords(selectedPatient.id).length})
                      </Typography>
                      <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => handleAddRecord(selectedPatient)}
                        sx={{
                          background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #388e3c 0%, #2e7d32 100%)'
                          }
                        }}
                      >
                        Add New Record
                      </Button>
                    </Box>
                    
                    {getPatientMedicalRecords(selectedPatient.id).length > 0 ? (
                      <List>
                        {getPatientMedicalRecords(selectedPatient.id)
                          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                          .map((record, index) => (
                          <Accordion key={record.id} sx={{ mb: 2, borderRadius: 2 }}>
                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                              <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                                <MedicalIcon sx={{ color: '#4caf50', mr: 2 }} />
                                <Box sx={{ flex: 1 }}>
                                  <Typography variant="subtitle1" sx={{ fontWeight: '600' }}>
                                    {record.diagnosis}
                                  </Typography>
                                  <Typography variant="body2" color="textSecondary">
                                    {formatDate(record.created_at)}
                                  </Typography>
                                </Box>
                                <Chip 
                                  label={record.follow_up_date ? 'Follow-up Scheduled' : 'No Follow-up'}
                                  size="small"
                                  sx={{
                                    background: record.follow_up_date ? '#ff9800' : '#9e9e9e',
                                    color: 'white',
                                    fontWeight: '600'
                                  }}
                                />
                              </Box>
                            </AccordionSummary>
                            <AccordionDetails>
                              <Grid container spacing={2}>
                                <Grid item xs={12} md={6}>
                                  <Typography variant="subtitle2" sx={{ fontWeight: '600', color: '#2c3e50', mb: 1 }}>
                                    Symptoms
                                  </Typography>
                                  <Typography variant="body2" sx={{ mb: 2 }}>
                                    {record.symptoms}
                                  </Typography>
                                  
                                  <Typography variant="subtitle2" sx={{ fontWeight: '600', color: '#2c3e50', mb: 1 }}>
                                    Treatment
                                  </Typography>
                                  <Typography variant="body2" sx={{ mb: 2 }}>
                                    {record.treatment}
                                  </Typography>
                                </Grid>
                                
                                <Grid item xs={12} md={6}>
                                  <Typography variant="subtitle2" sx={{ fontWeight: '600', color: '#2c3e50', mb: 1 }}>
                                    Prescription
                                  </Typography>
                                  <Typography variant="body2" sx={{ mb: 2 }}>
                                    {record.prescription || 'None'}
                                  </Typography>
                                  
                                  <Typography variant="subtitle2" sx={{ fontWeight: '600', color: '#2c3e50', mb: 1 }}>
                                    Follow-up Date
                                  </Typography>
                                  <Typography variant="body2" sx={{ mb: 2 }}>
                                    {formatDate(record.follow_up_date)}
                                  </Typography>
                                </Grid>
                                
                                <Grid item xs={12}>
                                  <Typography variant="subtitle2" sx={{ fontWeight: '600', color: '#2c3e50', mb: 1 }}>
                                    Doctor Notes
                                  </Typography>
                                  <Typography variant="body2">
                                    {record.doctor_notes}
                                  </Typography>
                                </Grid>
                              </Grid>
                            </AccordionDetails>
                          </Accordion>
                        ))}
                      </List>
                    ) : (
                      <Box sx={{ textAlign: 'center', py: 4 }}>
                        <MedicalIcon sx={{ fontSize: '4rem', color: '#ccc', mb: 2 }} />
                        <Typography variant="h6" color="textSecondary" sx={{ mb: 1 }}>
                          No medical records yet
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          Start adding medical records for this patient
                        </Typography>
                      </Box>
                    )}
                  </Box>
                )}

                {activeTab === 1 && (
                  <Box>
                    <Typography variant="h6" sx={{ mb: 3, color: '#2c3e50', fontWeight: '700' }}>
                      Appointment History
                    </Typography>
                    <List>
                      {selectedPatient.appointments
                        .sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date))
                        .map((appointment) => (
                        <ListItem key={appointment.id} sx={{ 
                          border: '1px solid #e0e0e0', 
                          borderRadius: 2, 
                          mb: 1,
                          background: 'rgba(76, 175, 80, 0.02)'
                        }}>
                          <ListItemAvatar>
                            <CalendarIcon sx={{ color: '#4caf50' }} />
                          </ListItemAvatar>
                          <ListItemText
                            primary={`${formatDate(appointment.appointment_date)} at ${appointment.appointment_time}`}
                            secondary={`Service: ${appointment.InstitutionService?.Service?.name || 'General Consultation'} | Institution: ${appointment.Institution?.name || 'Unknown'}`}
                          />
                          <Chip
                            label={appointment.status}
                            size="small"
                            sx={{
                              background: getStatusColor(appointment.status),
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
                            <MedicalIcon sx={{ color: '#4caf50' }} />
                          </ListItemAvatar>
                          <ListItemText
                            primary="Total Visits"
                            secondary={selectedPatient.appointments.length}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemAvatar>
                            <DescriptionIcon sx={{ color: '#4caf50' }} />
                          </ListItemAvatar>
                          <ListItemText
                            primary="Medical Records"
                            secondary={getPatientMedicalRecords(selectedPatient.id).length}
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
                              {selectedPatient.appointments.filter(apt => apt.status === 'completed').length}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              Completed
                            </Typography>
                          </Card>
                        </Grid>
                        <Grid item xs={6}>
                          <Card sx={{ p: 2, textAlign: 'center', background: 'rgba(33, 150, 243, 0.1)' }}>
                            <Typography variant="h4" sx={{ color: '#2196f3', fontWeight: '700' }}>
                              {getPatientMedicalRecords(selectedPatient.id).filter(record => record.follow_up_date).length}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              Follow-ups
                            </Typography>
                          </Card>
                        </Grid>
                      </Grid>
                    </Grid>
                  </Grid>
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

      {/* Add Medical Record Dialog */}
      <Dialog
        open={addRecordDialogOpen}
        onClose={() => setAddRecordDialogOpen(false)}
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
          Add New Medical Record
        </DialogTitle>
        
        <DialogContent sx={{ p: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Diagnosis"
                value={recordForm.diagnosis}
                onChange={(e) => setRecordForm({ ...recordForm, diagnosis: e.target.value })}
                placeholder="Enter the diagnosis..."
                required
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Symptoms"
                value={recordForm.symptoms}
                onChange={(e) => setRecordForm({ ...recordForm, symptoms: e.target.value })}
                placeholder="Describe the symptoms..."
                multiline
                rows={2}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Treatment"
                value={recordForm.treatment}
                onChange={(e) => setRecordForm({ ...recordForm, treatment: e.target.value })}
                placeholder="Describe the treatment provided..."
                multiline
                rows={2}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Prescription"
                value={recordForm.prescription}
                onChange={(e) => setRecordForm({ ...recordForm, prescription: e.target.value })}
                placeholder="Enter any prescriptions..."
                multiline
                rows={2}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Follow-up Date"
                type="date"
                value={recordForm.follow_up_date}
                onChange={(e) => setRecordForm({ ...recordForm, follow_up_date: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Doctor Notes"
                value={recordForm.notes}
                onChange={(e) => setRecordForm({ ...recordForm, notes: e.target.value })}
                placeholder="Additional notes and observations..."
                multiline
                rows={3}
              />
            </Grid>
          </Grid>
        </DialogContent>
        
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button 
            onClick={() => setAddRecordDialogOpen(false)}
            variant="outlined"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSubmitRecord}
            variant="contained"
            sx={{
              background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #388e3c 0%, #2e7d32 100%)'
              }
            }}
          >
            Add Record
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
    </DashboardLayout>
  );
};

export default MedicalRecords;
