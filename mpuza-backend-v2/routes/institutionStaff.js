const express = require('express');
const router = express.Router();
const {
    createInstitutionStaff, 
    listStaffByInstitution, 
    updateOwnProfile, 
    toggleStaffActivation,
    getStaffById,
    updateStaff,
    deleteStaff
} = require('../controllers/institutionStaffController');
const { 
    authenticate, 
    authorize, 
    verifyInstitutionAdmin, 
    verifyInstitutionManager, 
    verifyInstitutionStaff 
} = require('../middleware/authMiddleware');

// Create new staff member (Institution Admin or Manager)
// Accessible by: institution_admin or platform_admin
router.post(
  '/',
  authenticate,
  authorize('institution_staff', 'platform_admin'),
  verifyInstitutionAdmin,
  createInstitutionStaff
);

// List staff by institution
// Accessible by: institution_admin, institution_manager, or platform_admin
router.get(
  '/institution/:institution_id',
  authenticate,
  authorize('institution_staff', 'platform_admin'),
  verifyInstitutionAdmin,
  listStaffByInstitution
);

// Get staff member by ID
// Accessible by: institution_admin, institution_manager, or platform_admin
router.get(
  '/:id',
  authenticate,
  authorize('institution_staff', 'platform_admin'),
  getStaffById
);

// Edit staff details (admin only)
// Accessible by: institution_admin or platform_admin
router.put(
  '/:id',
  authenticate,
  authorize('institution_admin', 'platform_admin'),
  updateStaff
);

// Edit own profile
// Accessible by: own staff member
router.put(
  '/profile/own',
  authenticate,
  updateOwnProfile
);

// Toggle staff activation (activate/deactivate)
// Accessible by: institution_admin or platform_admin
router.patch(
  '/:staff_id/toggle-activation',
  authenticate,
  authorize('institution_admin', 'platform_admin'),
  toggleStaffActivation
);

// Delete staff member
// Accessible by: institution_admin or platform_admin
router.delete(
  '/:id',
  authenticate,
  authorize('institution_admin', 'platform_admin'),
  deleteStaff
);

module.exports = router;
