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
  Grid,
  Switch,
  FormControlLabel
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  Add as AddIcon,
  Refresh as RefreshIcon,
  LocationOn as LocationIcon,
  Business as BusinessIcon,
  LocalHospital as HospitalIcon,
  Verified as VerifiedIcon
} from '@mui/icons-material';
import axiosInstance from '../../utils/axiosInstance';
import DashboardLayout from '../../layouts/Dashboard';

const Institutions = () => {
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalInstitutions, setTotalInstitutions] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedInstitution, setSelectedInstitution] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchInstitutions();
  }, [page, rowsPerPage, searchTerm, typeFilter, statusFilter]);

  const fetchInstitutions = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page + 1,
        limit: rowsPerPage,
        ...(searchTerm && { search: searchTerm }),
        ...(typeFilter && { type: typeFilter }),
        ...(statusFilter !== '' && { status: statusFilter })
      });

      const response = await axiosInstance.get(`/platform-admins/institutions?${params}`);
      setInstitutions(response.data.institutions);
      setTotalInstitutions(response.data.total);
    } catch (error) {
      console.error('Error fetching institutions:', error);
      setSnackbar({
        open: true,
        message: 'Failed to fetch institutions',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (institutionId, newStatus) => {
    try {
      await axiosInstance.put(`/platform-admins/institutions/${institutionId}/status`, {
        is_active: newStatus
      });
      
      setSnackbar({
        open: true,
        message: `Institution ${newStatus ? 'activated' : 'deactivated'} successfully`,
        severity: 'success'
      });
      
      fetchInstitutions();
    } catch (error) {
      console.error('Error updating institution status:', error);
      setSnackbar({
        open: true,
        message: 'Failed to update institution status',
        severity: 'error'
      });
    }
  };

  const handleVerifyInstitution = async (institutionId, verified) => {
    try {
      await axiosInstance.post(`/platform-admins/institutions/${institutionId}/verify`, {
        verified
      });
      
      setSnackbar({
        open: true,
        message: `Institution ${verified ? 'verified' : 'unverified'} successfully`,
        severity: 'success'
      });
      
      fetchInstitutions();
    } catch (error) {
      console.error('Error verifying institution:', error);
      setSnackbar({
        open: true,
        message: 'Failed to verify institution',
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

  const getTypeColor = (type) => {
    const colors = {
      hospital: 'error',
      clinic: 'primary',
      lab: 'info',
      pharmacy: 'success',
      telemedicine: 'warning'
    };
    return colors[type] || 'default';
  };

  const getTypeIcon = (type) => {
    const icons = {
      hospital: <HospitalIcon />,
      clinic: <BusinessIcon />,
      lab: <BusinessIcon />,
      pharmacy: <BusinessIcon />,
      telemedicine: <BusinessIcon />
    };
    return icons[type] || <BusinessIcon />;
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
    setTypeFilter('');
    setStatusFilter('');
    setPage(0);
  };

  const getInstitutionStats = () => {
    const stats = {
      total: institutions.length,
      active: institutions.filter(i => i.is_active).length,
      inactive: institutions.filter(i => !i.is_active).length,
      hospitals: institutions.filter(i => i.type === 'hospital').length,
      clinics: institutions.filter(i => i.type === 'clinic').length,
      labs: institutions.filter(i => i.type === 'lab').length,
      pharmacies: institutions.filter(i => i.type === 'pharmacy').length,
      telemedicine: institutions.filter(i => i.type === 'telemedicine').length
    };
    return stats;
  };

  const stats = getInstitutionStats();

  return (
    <DashboardLayout 
      title="Institution Management"
      sidebarItems={[
        { label: 'Dashboard', path: '/platform-admin/dashboard' },
        { label: 'Users', path: '/platform-admin/users' },
        { label: 'Institutions', path: '/platform-admin/institutions' },
        { label: 'Services', path: '/platform-admin/services' },
        { label: 'Analytics', path: '/platform-admin/analytics' },
        { label: 'Settings', path: '/platform-admin/settings' },
      ]}
      userRole="platform_admin"
    >
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            Institution Management
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {/* Navigate to add institution page */}}
          >
            Register New Institution
          </Button>
        </Box>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Institutions
                </Typography>
                <Typography variant="h4">
                  {stats.total}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Active
                </Typography>
                <Typography variant="h4" color="success.main">
                  {stats.active}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Hospitals
                </Typography>
                <Typography variant="h4" color="error.main">
                  {stats.hospitals}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Clinics
                </Typography>
                <Typography variant="h4" color="primary.main">
                  {stats.clinics}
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
                label="Search Institutions"
                value={searchTerm}
                onChange={handleSearch}
                placeholder="Search by name, city, or district..."
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select
                  value={typeFilter}
                  label="Type"
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <MenuItem value="">All Types</MenuItem>
                  <MenuItem value="hospital">Hospital</MenuItem>
                  <MenuItem value="clinic">Clinic</MenuItem>
                  <MenuItem value="lab">Laboratory</MenuItem>
                  <MenuItem value="pharmacy">Pharmacy</MenuItem>
                  <MenuItem value="telemedicine">Telemedicine</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="">All Status</MenuItem>
                  <MenuItem value="true">Active</MenuItem>
                  <MenuItem value="false">Inactive</MenuItem>
                </Select>
              </FormControl>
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
                onClick={fetchInstitutions}
                fullWidth
              >
                Refresh
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Institutions Table */}
        <Paper sx={{ width: '100%', overflow: 'hidden' }}>
          <TableContainer sx={{ maxHeight: 440 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>Institution</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Contact</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      Loading institutions...
                    </TableCell>
                  </TableRow>
                ) : institutions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      No institutions found
                    </TableCell>
                  </TableRow>
                ) : (
                  institutions.map((institution) => (
                    <TableRow key={institution.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {getTypeIcon(institution.type)}
                          <Box sx={{ ml: 1 }}>
                            <Typography variant="body2" fontWeight="medium">
                              {institution.name}
                            </Typography>
                            {institution.description && (
                              <Typography variant="caption" color="textSecondary">
                                {institution.description.substring(0, 50)}...
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={institution.type}
                          color={getTypeColor(institution.type)}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <LocationIcon sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                          <Typography variant="body2">
                            {institution.city}, {institution.district}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">{institution.phone}</Typography>
                          <Typography variant="caption" color="textSecondary">
                            {institution.email}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip
                            label={institution.is_active ? 'Active' : 'Inactive'}
                            color={institution.is_active ? 'success' : 'default'}
                            size="small"
                          />
                          {institution.verified && (
                            <Tooltip title="Verified">
                              <VerifiedIcon color="success" fontSize="small" />
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>{formatDate(institution.createdAt)}</TableCell>
                      <TableCell align="center">
                        <Tooltip title="View Details">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setSelectedInstitution(institution);
                              setViewDialogOpen(true);
                            }}
                          >
                            <ViewIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit Institution">
                          <IconButton
                            size="small"
                            onClick={() => {/* Navigate to edit institution page */}}
                          >
                            <EditIcon />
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
            count={totalInstitutions}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </Paper>

        {/* View Institution Dialog */}
        <Dialog 
          open={viewDialogOpen} 
          onClose={() => setViewDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {selectedInstitution && getTypeIcon(selectedInstitution.type)}
              Institution Details
            </Box>
          </DialogTitle>
          <DialogContent>
            {selectedInstitution && (
              <Box sx={{ mt: 1 }}>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <Typography variant="h6" gutterBottom>
                      {selectedInstitution.name}
                    </Typography>
                    <Typography variant="body2" color="textSecondary" paragraph>
                      {selectedInstitution.description}
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                      Basic Information
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Box>
                        <Typography variant="caption" color="textSecondary">Type</Typography>
                        <Chip
                          label={selectedInstitution.type}
                          color={getTypeColor(selectedInstitution.type)}
                          size="small"
                          sx={{ ml: 1 }}
                        />
                      </Box>
                      <Box>
                        <Typography variant="caption" color="textSecondary">Phone</Typography>
                        <Typography variant="body2">{selectedInstitution.phone}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="textSecondary">Email</Typography>
                        <Typography variant="body2">{selectedInstitution.email}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="textSecondary">Website</Typography>
                        <Typography variant="body2">
                          {selectedInstitution.website ? (
                            <a href={selectedInstitution.website} target="_blank" rel="noopener noreferrer">
                              {selectedInstitution.website}
                            </a>
                          ) : 'Not provided'}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                      Location
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Box>
                        <Typography variant="caption" color="textSecondary">Address</Typography>
                        <Typography variant="body2">{selectedInstitution.address_line}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="textSecondary">City</Typography>
                        <Typography variant="body2">{selectedInstitution.city}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="textSecondary">District</Typography>
                        <Typography variant="body2">{selectedInstitution.district}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="textSecondary">Country</Typography>
                        <Typography variant="body2">{selectedInstitution.country}</Typography>
                      </Box>
                    </Box>
                  </Grid>

                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                      Status & Verification
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={selectedInstitution.is_active}
                            onChange={(e) => handleStatusChange(selectedInstitution.id, e.target.checked)}
                            color="success"
                          />
                        }
                        label="Active"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={selectedInstitution.verified || false}
                            onChange={(e) => handleVerifyInstitution(selectedInstitution.id, e.target.checked)}
                            color="primary"
                          />
                        }
                        label="Verified"
                      />
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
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

export default Institutions;
