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
  Snackbar
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Visibility as ViewIcon } from '@mui/icons-material';
import DashboardLayout from '../../layouts/Dashboard';
import { AuthContext } from '../../contexts/AuthContext';
import axiosInstance from '../../utils/axiosInstance';

const Staff = () => {
  const { auth } = useContext(AuthContext);
  const user = auth?.user || auth;
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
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
    role: 'institution_manager'
  });

  useEffect(() => {
    if (user?.institutionId) {
      fetchStaff();
    }
  }, [user?.institutionId]);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`/institution-staff/institution/${user.institutionId}`);
      setStaff(response.data.staff || []);
    } catch (error) {
      console.error('Error fetching staff:', error);
      setSnackbar({
        open: true,
        message: 'Failed to fetch staff members',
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
      role: 'institution_manager'
    });
    setIsEdit(false);
    setSelectedStaff(null);
    setDialogOpen(true);
  };

  const handleEdit = (staffMember) => {
    setSelectedStaff(staffMember);
    setFormData({
      first_name: staffMember.user.first_name,
      last_name: staffMember.user.last_name,
      email: staffMember.user.email,
      phone: staffMember.phone || '',
      gender: staffMember.gender || '',
      dob: staffMember.dob || '',
      national_id: staffMember.national_id || '',
      address_line: staffMember.address_line || '',
      city: staffMember.city || '',
      district: staffMember.district || '',
      country: staffMember.country || '',
      role: staffMember.role
    });
    setIsEdit(true);
    setDialogOpen(true);
  };

  const handleView = (staffMember) => {
    setSelectedStaff(staffMember);
    setFormData({
      first_name: staffMember.user.first_name,
      last_name: staffMember.user.last_name,
      email: staffMember.user.email,
      phone: staffMember.phone || '',
      gender: staffMember.gender || '',
      dob: staffMember.dob || '',
      national_id: staffMember.national_id || '',
      address_line: staffMember.address_line || '',
      city: staffMember.city || '',
      district: staffMember.district || '',
      country: staffMember.country || '',
      role: staffMember.role
    });
    setIsEdit(false);
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (isEdit) {
        await axiosInstance.put(`/institution-staff/${selectedStaff.id}`, {
          ...formData,
          institution_id: user.institutionId
        });
        setSnackbar({
          open: true,
          message: 'Staff member updated successfully',
          severity: 'success'
        });
      } else {
        await axiosInstance.post('/institution-staff', {
          ...formData,
          institution_id: user.institutionId
        });
        setSnackbar({
          open: true,
          message: 'Staff member created successfully',
          severity: 'success'
        });
      }
      setDialogOpen(false);
      fetchStaff();
    } catch (error) {
      console.error('Error saving staff member:', error);
      setSnackbar({
        open: true,
        message: error.response?.data?.error || 'Failed to save staff member',
        severity: 'error'
      });
    }
  };

  const handleDelete = async (staffId) => {
    if (window.confirm('Are you sure you want to delete this staff member?')) {
      try {
        await axiosInstance.delete(`/institution-staff/${staffId}`);
        setSnackbar({
          open: true,
          message: 'Staff member deleted successfully',
          severity: 'success'
        });
        fetchStaff();
      } catch (error) {
        console.error('Error deleting staff member:', error);
        setSnackbar({
          open: true,
          message: 'Failed to delete staff member',
          severity: 'error'
        });
      }
    }
  };

  const handleToggleActivation = async (staffId, currentStatus) => {
    try {
      await axiosInstance.patch(`/institution-staff/${staffId}/toggle-activation`);
      setSnackbar({
        open: true,
        message: `Staff member ${!currentStatus ? 'activated' : 'deactivated'} successfully`,
        severity: 'success'
      });
      fetchStaff();
    } catch (error) {
      console.error('Error toggling activation:', error);
      setSnackbar({
        open: true,
        message: 'Failed to toggle activation',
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

  // Show loading or no institution message
  if (loading) {
    return (
      <DashboardLayout title="Staff Management">
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography>Loading staff members...</Typography>
        </Box>
      </DashboardLayout>
    );
  }

  if (!user?.institutionId) {
    return (
      <DashboardLayout title="Staff Management">
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography color="error">No institution associated with your account.</Typography>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Staff Management">
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            Staff Management
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAdd}
          >
            Add Staff Member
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
                    <TableCell>Role</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {staff
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((staffMember) => (
                      <TableRow key={staffMember.id}>
                        <TableCell>
                          {staffMember.user.first_name} {staffMember.user.last_name}
                        </TableCell>
                        <TableCell>{staffMember.user.email}</TableCell>
                        <TableCell>
                          <Chip
                            label={staffMember.role.replace('_', ' ')}
                            color={staffMember.role === 'institution_admin' ? 'primary' : 'secondary'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{staffMember.phone || '-'}</TableCell>
                        <TableCell>
                          <Chip
                            label={staffMember.activated ? 'Active' : 'Inactive'}
                            color={staffMember.activated ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <IconButton onClick={() => handleView(staffMember)} size="small">
                            <ViewIcon />
                          </IconButton>
                          <IconButton onClick={() => handleEdit(staffMember)} size="small">
                            <EditIcon />
                          </IconButton>
                          <IconButton onClick={() => handleDelete(staffMember.id)} size="small" color="error">
                            <DeleteIcon />
                          </IconButton>
                          <Switch
                            checked={staffMember.activated}
                            onChange={() => handleToggleActivation(staffMember.id, staffMember.activated)}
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
              count={staff.length}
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
            {isEdit ? 'Edit Staff Member' : 'Add New Staff Member'}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mt: 2 }}>
              <TextField
                label="First Name"
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                fullWidth
                disabled={!isEdit}
              />
              <TextField
                label="Last Name"
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                fullWidth
                disabled={!isEdit}
              />
              <TextField
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                fullWidth
                disabled={!isEdit}
              />
              <TextField
                label="Phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                fullWidth
              />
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
              <TextField
                label="Date of Birth"
                type="date"
                value={formData.dob}
                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="National ID"
                value={formData.national_id}
                onChange={(e) => setFormData({ ...formData, national_id: e.target.value })}
                fullWidth
              />
              <TextField
                label="Address Line"
                value={formData.address_line}
                onChange={(e) => setFormData({ ...formData, address_line: e.target.value })}
                fullWidth
              />
              <TextField
                label="City"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                fullWidth
              />
              <TextField
                label="District"
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                fullWidth
              />
              <TextField
                label="Country"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                fullWidth
              />
              {!isEdit && (
                <FormControl fullWidth>
                  <InputLabel>Role</InputLabel>
                  <Select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    label="Role"
                  >
                    <MenuItem value="institution_manager">Institution Manager</MenuItem>
                    <MenuItem value="institution_admin">Institution Admin</MenuItem>
                  </Select>
                </FormControl>
              )}
            </Box>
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

export default Staff;
