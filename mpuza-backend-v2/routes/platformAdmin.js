const express = require('express');
const router = express.Router();
const {
  // Profile & Admin Management
  createPlatformAdmin,
  confirmPlatformAdmin,
  updateOwnProfile,
  
  // Dashboard Functions
  getDashboardStats,
  getRecentActivity,
  getSystemHealth,
  
  // User Management
  getAllUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
  
  // Institution Management
  getAllInstitutions,
  getInstitutionById,
  updateInstitutionStatus,
  verifyInstitution,
  
  // Doctor Management
  getAllDoctors,
  getDoctorById,
  
  // Service Management
  getAllServices,
  createService,
  updateService,
  deleteService,
  
  // Analytics
  getUserAnalytics,
  getInstitutionAnalytics,
  getAppointmentAnalytics,
  getRevenueAnalytics
} = require('../controllers/platformAdminController');

const { authenticate, authorize } = require('../middleware/authMiddleware');

// ===== PROFILE & ADMIN MANAGEMENT =====
// ✅ Create platform admin (only other platform admins can do this)
router.post('/create', authenticate, authorize('platform_admin'), createPlatformAdmin);

// ✅ Update own profile
router.put('/profile', authenticate, updateOwnProfile);

// ✅ Confirm account and set password (from email link)
router.post('/confirm/:token', confirmPlatformAdmin);

// ===== DASHBOARD FUNCTIONS =====
// ✅ Get platform dashboard statistics
router.get('/dashboard/stats', authenticate, authorize('platform_admin'), getDashboardStats);

// ✅ Get recent platform activity
router.get('/dashboard/recent-activity', authenticate, authorize('platform_admin'), getRecentActivity);

// ✅ Get system health status
router.get('/dashboard/system-health', authenticate, authorize('platform_admin'), getSystemHealth);

// ===== USER MANAGEMENT =====
// ✅ Get all users with pagination and filtering
router.get('/users', authenticate, authorize('platform_admin'), getAllUsers);

// ✅ Get specific user by ID
router.get('/users/:id', authenticate, authorize('platform_admin'), getUserById);

// ✅ Update user status (activate/deactivate)
router.put('/users/:id/status', authenticate, authorize('platform_admin'), updateUserStatus);

// ✅ Delete user (permanent removal)
router.delete('/users/:id', authenticate, authorize('platform_admin'), deleteUser);

// ===== INSTITUTION MANAGEMENT =====
// ✅ Get all institutions with pagination and filtering
router.get('/institutions', authenticate, authorize('platform_admin'), getAllInstitutions);

// ✅ Get specific institution by ID
router.get('/institutions/:id', authenticate, authorize('platform_admin'), getInstitutionById);

// ✅ Update institution status (activate/deactivate)
router.put('/institutions/:id/status', authenticate, authorize('platform_admin'), updateInstitutionStatus);

// ✅ Verify/unverify institution
router.post('/institutions/:id/verify', authenticate, authorize('platform_admin'), verifyInstitution);

// ===== DOCTOR MANAGEMENT =====
// ✅ Get all doctors with pagination and filtering
router.get('/doctors', authenticate, authorize('platform_admin'), getAllDoctors);

// ✅ Get specific doctor by ID
router.get('/doctors/:id', authenticate, authorize('platform_admin'), getDoctorById);

// ===== SERVICE MANAGEMENT =====
// ✅ Get all services
router.get('/services', authenticate, authorize('platform_admin'), getAllServices);

// ✅ Create new service
router.post('/services', authenticate, authorize('platform_admin'), createService);

// ✅ Update existing service
router.put('/services/:id', authenticate, authorize('platform_admin'), updateService);

// ✅ Delete service
router.delete('/services/:id', authenticate, authorize('platform_admin'), deleteService);

// ===== ANALYTICS =====
// ✅ Get user analytics with period filtering
router.get('/analytics/users', authenticate, authorize('platform_admin'), getUserAnalytics);

// ✅ Get institution analytics
router.get('/analytics/institutions', authenticate, authorize('platform_admin'), getInstitutionAnalytics);

// ✅ Get appointment analytics with period filtering
router.get('/analytics/appointments', authenticate, authorize('platform_admin'), getAppointmentAnalytics);

// ✅ Get revenue analytics
router.get('/analytics/revenue', authenticate, authorize('platform_admin'), getRevenueAnalytics);

module.exports = router;
