import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  Button,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Alert,
  Snackbar,
  Tooltip,
  Card,
  CardContent,
  Grid
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Refresh as RefreshIcon,
  MedicalServices as SpecialtyIcon
} from '@mui/icons-material';
import axiosInstance from '../../utils/axiosInstance';
import DashboardLayout from '../../layouts/Dashboard';

const Specialties = () => {
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  useEffect(() => {
    fetchSpecialties();
  }, [page, rowsPerPage, searchTerm]);

  const fetchSpecialties = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/specialties');
      setSpecialties(response.data);
    } catch (error) {
      console.error('Error fetching specialties:', error);
      setSnackbar({
        open: true,
        message: 'Failed to fetch specialties',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSpecialty = async () => {
    try {
      await axiosInstance.post('/specialties', formData);
      setSnackbar({
        open: true,
        message: 'Specialty created successfully',
        severity: 'success'
      });
      setDialogOpen(false);
      resetForm();
      fetchSpecialties();
    } catch (error) {
      console.error('Error creating specialty:', error);
      setSnackbar({
        open: true,
        message: error.response?.data?.message || 'Failed to create specialty',
        severity: 'error'
      });
    }
  };

  const handleUpdateSpecialty = async () => {
    try {
      await axiosInstance.put(`/specialties/${selectedSpecialty.id}`, formData);
      setSnackbar({
        open: true,
        message: 'Specialty updated successfully',
        severity: 'success'
      });
      setDialogOpen(false);
      resetForm();
      fetchSpecialties();
    } catch (error) {
      console.error('Error updating specialty:', error);
      setSnackbar({
        open: true,
        message: error.response?.data?.message || 'Failed to update specialty',
        severity: 'error'
      });
    }
  };

  const handleDeleteSpecialty = async (specialtyId) => {
    if (window.confirm('Are you sure you want to delete this specialty? This action cannot be undone.')) {
      try {
        await axiosInstance.delete(`/specialties/${specialtyId}`);
        setSnackbar({
          open: true,
          message: 'Specialty deleted successfully',
          severity: 'success'
        });
        fetchSpecialties();
      } catch (error) {
        console.error('Error deleting specialty:', error);
        setSnackbar({
          open: true,
          message: error.response?.data?.message || 'Failed to delete specialty',
          severity: 'error'
        });
      }
    }
  };

  const handleEdit = (specialty) => {
    setSelectedSpecialty(specialty);
    setFormData({
      name: specialty.name,
      description: specialty.description || ''
    });
    setIsEdit(true);
    setDialogOpen(true);
  };

  const handleAdd = () => {
    setIsEdit(false);
    setSelectedSpecialty(null);
    resetForm();
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: ''
    });
  };

  const handleSubmit = () => {
    if (isEdit) {
      handleUpdateSpecialty();
    } else {
      handleCreateSpecialty();
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setPage(0);
  };

  const getSpecialtyStats = () => {
    const stats = {
      total: specialties.length,
      withDescription: specialties.filter(s => s.description).length,
      withoutDescription: specialties.filter(s => !s.description).length
    };
    return stats;
  };

  const stats = getSpecialtyStats();

  const filteredSpecialties = specialties.filter(specialty => {
    const matchesSearch = specialty.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (specialty.description && specialty.description.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesSearch;
  });

  const paginatedSpecialties = filteredSpecialties.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <DashboardLayout 
      title="Specialty Management"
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
            Specialty Management
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAdd}
          >
            Add New Specialty
          </Button>
        </Box>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Specialties
                </Typography>
                <Typography variant="h4">
                  {stats.total}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  With Description
                </Typography>
                <Typography variant="h4" color="success.main">
                  {stats.withDescription}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Without Description
                </Typography>
                <Typography variant="h4" color="warning.main">
                  {stats.withoutDescription}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Search and Filters */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Search Specialties"
                value={searchTerm}
                onChange={handleSearch}
                placeholder="Search by name or description..."
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <Button
                variant="outlined"
                startIcon={<FilterIcon />}
                onClick={clearFilters}
                fullWidth
              >
                Clear
              </Button>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={fetchSpecialties}
                fullWidth
              >
                Refresh
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Specialties Table */}
        <Paper sx={{ width: '100%', overflow: 'hidden' }}>
          <TableContainer sx={{ maxHeight: 440 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>Specialty</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell>Updated</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      Loading specialties...
                    </TableCell>
                  </TableRow>
                ) : paginatedSpecialties.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No specialties found
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedSpecialties.map((specialty) => (
                    <TableRow key={specialty.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <SpecialtyIcon sx={{ mr: 1, color: 'primary.main' }} />
                          <Typography variant="body2" fontWeight="medium">
                            {specialty.name}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="textSecondary">
                          {specialty.description ? 
                            specialty.description.length > 50 ? 
                              `${specialty.description.substring(0, 50)}...` : 
                              specialty.description 
                            : 'No description'
                          }
                        </Typography>
                      </TableCell>
                      <TableCell>{formatDate(specialty.createdAt)}</TableCell>
                      <TableCell>{formatDate(specialty.updatedAt)}</TableCell>
                      <TableCell align="center">
                        <Tooltip title="Edit Specialty">
                          <IconButton
                            size="small"
                            onClick={() => handleEdit(specialty)}
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Specialty">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeleteSpecialty(specialty.id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={filteredSpecialties.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </Paper>

        {/* Add/Edit Specialty Dialog */}
        <Dialog 
          open={dialogOpen} 
          onClose={() => setDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SpecialtyIcon />
              {isEdit ? 'Edit Specialty' : 'Add New Specialty'}
            </Box>
          </DialogTitle>
          <DialogContent>
            <Box sx={{ mt: 1 }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Specialty Name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="e.g., Cardiology, Neurology, Pediatrics..."
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    multiline
                    rows={4}
                    placeholder="Describe the specialty and what it covers..."
                  />
                </Grid>
              </Grid>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button 
              onClick={handleSubmit} 
              variant="contained"
              disabled={!formData.name}
            >
              {isEdit ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </Dialog>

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

export default Specialties;
