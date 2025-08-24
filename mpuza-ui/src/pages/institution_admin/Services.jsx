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
  Switch
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Visibility as ViewIcon } from '@mui/icons-material';
import DashboardLayout from '../../layouts/Dashboard';
import { AuthContext } from '../../contexts/AuthContext';
import axiosInstance from '../../utils/axiosInstance';

const Services = () => {
  const { auth } = useContext(AuthContext);
  const user = auth?.user || auth;
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [isEdit, setIsEdit] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    duration: '',
    is_active: true
  });

  useEffect(() => {
    if (user?.institutionId) {
      fetchServices();
    }
  }, [user?.institutionId]);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`/institution/${user.institutionId}/services`);
      setServices(response.data.services || []);
    } catch (error) {
      console.error('Error fetching services:', error);
      setSnackbar({
        open: true,
        message: 'Failed to fetch services',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setFormData({
      name: '',
      description: '',
      category: '',
      price: '',
      duration: '',
      is_active: true
    });
    setIsEdit(false);
    setSelectedService(null);
    setDialogOpen(true);
  };

  const handleEdit = (service) => {
    setSelectedService(service);
    setFormData({
      name: service.name || '',
      description: service.description || '',
      category: service.category || '',
      price: service.price || '',
      duration: service.duration || '',
      is_active: service.is_active !== undefined ? service.is_active : true
    });
    setIsEdit(true);
    setDialogOpen(true);
  };

  const handleView = (service) => {
    setSelectedService(service);
    setFormData({
      name: service.name || '',
      description: service.description || '',
      category: service.category || '',
      price: service.price || '',
      duration: service.duration || '',
      is_active: service.is_active !== undefined ? service.is_active : true
    });
    setIsEdit(false);
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (isEdit) {
        await axiosInstance.put(`/institution/${user.institutionId}/services/${selectedService.id}`, formData);
        setSnackbar({
          open: true,
          message: 'Service updated successfully',
          severity: 'success'
        });
      } else {
        await axiosInstance.post(`/institution/${user.institutionId}/services`, formData);
        setSnackbar({
          open: true,
          message: 'Service created successfully',
          severity: 'success'
        });
      }
      setDialogOpen(false);
      fetchServices();
    } catch (error) {
      console.error('Error saving service:', error);
      setSnackbar({
        open: true,
        message: error.response?.data?.error || 'Failed to save service',
        severity: 'error'
      });
    }
  };

  const handleDelete = async (serviceId) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        await axiosInstance.delete(`/institution/${user.institutionId}/services/${serviceId}`);
        setSnackbar({
          open: true,
          message: 'Service deleted successfully',
          severity: 'success'
        });
        fetchServices();
      } catch (error) {
        console.error('Error deleting service:', error);
        setSnackbar({
          open: true,
          message: 'Failed to delete service',
          severity: 'error'
        });
      }
    }
  };

  const handleToggleActive = async (serviceId, currentStatus) => {
    try {
      await axiosInstance.patch(`/institution/${user.institutionId}/services/${serviceId}/toggle`, {
        is_active: !currentStatus
      });
      setSnackbar({
        open: true,
        message: `Service ${!currentStatus ? 'activated' : 'deactivated'} successfully`,
        severity: 'success'
      });
      fetchServices();
    } catch (error) {
      console.error('Error toggling service status:', error);
      setSnackbar({
        open: true,
        message: 'Failed to update service status',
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

  if (loading) {
    return (
      <DashboardLayout title="Services Management">
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography>Loading services...</Typography>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Services Management">
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            Services Management
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAdd}
          >
            Add Service
          </Button>
        </Box>

        <Card>
          <CardContent>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Duration</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {services
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((service) => (
                      <TableRow key={service.id}>
                        <TableCell>{service.name}</TableCell>
                        <TableCell>
                          <Chip label={service.category} size="small" color="primary" />
                        </TableCell>
                        <TableCell>
                          {service.description?.length > 50 
                            ? `${service.description.substring(0, 50)}...` 
                            : service.description || '-'}
                        </TableCell>
                        <TableCell>{service.price ? `$${service.price}` : '-'}</TableCell>
                        <TableCell>{service.duration ? `${service.duration} min` : '-'}</TableCell>
                        <TableCell>
                          <Chip
                            label={service.is_active ? 'Active' : 'Inactive'}
                            color={service.is_active ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <IconButton onClick={() => handleView(service)} size="small">
                            <ViewIcon />
                          </IconButton>
                          <IconButton onClick={() => handleEdit(service)} size="small">
                            <EditIcon />
                          </IconButton>
                          <IconButton onClick={() => handleDelete(service.id)} size="small" color="error">
                            <DeleteIcon />
                          </IconButton>
                          <Switch
                            checked={service.is_active}
                            onChange={() => handleToggleActive(service.id, service.is_active)}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={services.length}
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
            {isEdit ? 'Edit Service' : 'Add New Service'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Service Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  fullWidth
                  disabled={!isEdit}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    label="Category"
                  >
                    <MenuItem value="consultation">Consultation</MenuItem>
                    <MenuItem value="diagnostic">Diagnostic</MenuItem>
                    <MenuItem value="treatment">Treatment</MenuItem>
                    <MenuItem value="surgery">Surgery</MenuItem>
                    <MenuItem value="preventive">Preventive Care</MenuItem>
                    <MenuItem value="emergency">Emergency</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  fullWidth
                  multiline
                  rows={3}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Price ($)"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  fullWidth
                  inputProps={{ min: 0, step: 0.01 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Duration (minutes)"
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  fullWidth
                  inputProps={{ min: 1 }}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.value })}
                    label="Status"
                  >
                    <MenuItem value={true}>Active</MenuItem>
                    <MenuItem value={false}>Inactive</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            {isEdit && <Button onClick={handleSubmit} variant="contained">Update</Button>}
            {!isEdit && <Button onClick={handleSubmit} variant="contained">Create</Button>}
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

export default Services;
