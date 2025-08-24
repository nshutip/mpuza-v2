const express = require('express');
const router = express.Router();
const {
    registerDoctor,
    listDoctorsByInstitution,
    updateOwnProfile,
    getDoctorSpecialties,
    updateDoctorSpecialties,
    toggleDoctorActivation,
    getDoctorInstitutions
} = require('../controllers/doctorController');
const { 
    authenticate, authorize, 
    verifyInstitutionAdmin, verifyInstitutionManager, 
    verifyInstitutionStaff, verifyDoctor 
} = require('../middleware/authMiddleware');

// 1. Register a new doctor (Institution Admin only)
router.post(
  '/',
  authenticate,
  authorize('institution_staff'),
  verifyInstitutionAdmin,
  registerDoctor
);

// 2. List doctors under an institution (Institution Admin/Manager)
router.get(
  '/institution/:institution_id',
  authenticate,
  authorize(['institution_staff']),
  verifyInstitutionStaff,
  listDoctorsByInstitution
);

// 3. Doctor updates their own profile
router.put(
  '/profile',
  authenticate,
  authorize('doctor'),
  updateOwnProfile
);

// 4. Activate or deactivate doctor (Institution Admin only)
router.patch(
  '/:doctor_id/institution/:institution_id/toggle',
  authenticate,
  authorize('institution_staff'),
  verifyInstitutionAdmin,
  toggleDoctorActivation
);

router.get('/:doctor_id/specialties', getDoctorSpecialties);

router.get('/:doctor_id/institutions', getDoctorInstitutions);

// 5. Update doctor's specialties (Institution Admin only)
router.put(
  '/:doctor_id/specialties',
  authenticate,
  authorize('institution_staff'),
  verifyDoctor,
  updateDoctorSpecialties
);

module.exports = router;
