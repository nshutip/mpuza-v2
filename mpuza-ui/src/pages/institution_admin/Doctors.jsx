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
  Switch,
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
  Grid
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Visibility as ViewIcon } from '@mui/icons-material';
import DashboardLayout from '../../layouts/Dashboard';
import { AuthContext } from '../../contexts/AuthContext';
import axiosInstance from '../../utils/axiosInstance';

const Doctors = () => {
  const { auth } = useContext(AuthContext);
  const user = auth?.user || auth;
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [isEdit, setIsEdit] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [formData, setFormData] = useState({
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
    country: '',
    bio: '',
    license_number: '',
    specialties: []
  });

  useEffect(() => {
    if (user?.institutionId) {
      fetchDoctors();
    }
  }, [user?.institutionId]);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`/institution/${user.institutionId}/doctors`);
      setDoctors(response.data.doctors || []);
    } catch (error) {
      console.error('Error fetching doctors:', error);
      setSnackbar({
        open: true,
        message: 'Failed to fetch doctors',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setFormData({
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
      country: '',
      bio: '',
      license_number: '',
      specialties: []
    });
    setIsEdit(false);
    setSelectedDoctor(null);
    setDialogOpen(true);
  };

  const handleEdit = (doctor) => {
    setSelectedDoctor(doctor);
    setFormData({
      first_name: doctor.user?.first_name || '',
      last_name: doctor.user?.last_name || '',
      email: doctor.user?.email || '',
      phone: doctor.phone || '',
      gender: doctor.gender || '',
      dob: doctor.dob || '',
      national_id: doctor.national_id || '',
      address_line: doctor.address_line || '',
      city: doctor.city || '',
      district: doctor.district || '',
      country: doctor.country || '',
      bio: doctor.bio || '',
      license_number: doctor.license_number || '',
      specialties: doctor.specialties || []
    });
    setIsEdit(true);
    setDialogOpen(true);
  };

  const handleView = (doctor) => {
    setSelectedDoctor(doctor);
    setFormData({
      first_name: doctor.user?.first_name || '',
      last_name: doctor.user?.last_name || '',
      email: doctor.user?.email || '',
      phone: doctor.phone || '',
      gender: doctor.gender || '',
      dob: doctor.dob || '',
      national_id: doctor.national_id || '',
      address_line: doctor.address_line || '',
      city: doctor.city || '',
      district: doctor.district || '',
      country: doctor.country || '',
      bio: doctor.bio || '',
      license_number: doctor.license_number || '',
      specialties: doctor.specialties || []
    });
    setIsEdit(false);
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (isEdit) {
        await axiosInstance.put(`/doctors/${selectedDoctor.id}`, {
          ...formData,
          institution_id: user.institutionId
        });
        setSnackbar({
          open: true,
          message: 'Doctor updated successfully',
          severity: 'success'
        });
      } else {
        await axiosInstance.post('/doctors', {
          ...formData,
          institution_id: user.institutionId
        });
        setSnackbar({
          open: true,
          message: 'Doctor registered successfully',
          severity: 'success'
        });
      }
      setDialogOpen(false);
      fetchDoctors();
    } catch (error) {
      console.error('Error saving doctor:', error);
      setSnackbar({
        open: true,
        message: error.response?.data?.error || 'Failed to save doctor',
        severity: 'error'
      });
    }
  };

  const handleDelete = async (doctorId) => {
    if (window.confirm('Are you sure you want to remove this doctor from your institution?')) {
      try {
        await axiosInstance.delete(`/institution/${user.institutionId}/doctors/${doctorId}`);
        setSnackbar({
          open: true,
          message: 'Doctor removed from institution successfully',
          severity: 'success'
        });
        fetchDoctors();
      } catch (error) {
        console.error('Error removing doctor:', error);
        setSnackbar({
          open: true,
          message: 'Failed to remove doctor',
          severity: 'error'
        });
      }
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  if (loading) {
    return (
      <DashboardLayout title="Doctors Management">
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography>Loading doctors...</Typography>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Doctors Management">
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            Doctors Management
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAdd}
          >
            Register Doctor
          </Button>
        </Box>

        <Card>
          <CardContent>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>License</TableCell>
                    <TableCell>Specialties</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {doctors
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((doctor) => (
                      <TableRow key={doctor.id}>
                        <TableCell>
                          {doctor.user?.first_name} {doctor.user?.last_name}
                        </TableCell>
                        <TableCell>{doctor.user?.email}</TableCell>
                        <TableCell>{doctor.license_number}</TableCell>
                        <TableCell>
                          {doctor.specialties?.map((specialty, index) => (
                            <Chip
                              key={index}
                              label={specialty.name}
                              size="small"
                              sx={{ mr: 0.5, mb: 0.5 }}
                            />
                          )) || '-'}
                        </TableCell>
                        <TableCell>{doctor.phone || '-'}</TableCell>
                        <TableCell>
                          <Chip
                            label={doctor.verified ? 'Verified' : 'Pending'}
                            color={doctor.verified ? 'success' : 'warning'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <IconButton onClick={() => handleView(doctor)} size="small">
                            <ViewIcon />
                          </IconButton>
                          <IconButton onClick={() => handleEdit(doctor)} size="small">
                            <EditIcon />
                          </IconButton>
                          <IconButton onClick={() => handleDelete(doctor.id)} size="small" color="error">
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={doctors.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </CardContent>
        </Card>

        {/* Add/Edit Dialog */}
        <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>
            {isEdit ? 'Edit Doctor' : 'Register New Doctor'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="First Name"
                  value={formData.first_name}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  fullWidth
                  disabled={!isEdit}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Last Name"
                  value={formData.last_name}
                  onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  fullWidth
                  disabled={!isEdit}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  fullWidth
                  disabled={!isEdit}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Gender</InputLabel>
                  <Select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    label="Gender"
                  >
                    <MenuItem value="male">Male</MenuItem>
                    <MenuItem value="female">Female</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Date of Birth"
                  type="date"
                  value={formData.dob}
                  onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="National ID"
                  value={formData.national_id}
                  onChange={(e) => setFormData({ ...formData, national_id: e.target.value })}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="License Number"
                  value={formData.license_number}
                  onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                  fullWidth
                  disabled={!isEdit}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Bio"
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  fullWidth
                  multiline
                  rows={3}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Address Line"
                  value={formData.address_line}
                  onChange={(e) => setFormData({ ...formData, address_line: e.target.value })}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="City"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="District"
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Country"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  fullWidth
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            {isEdit && <Button onClick={handleSubmit} variant="contained">Update</Button>}
            {!isEdit && <Button onClick={handleSubmit} variant="contained">Register</Button>}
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

export default Doctors;
