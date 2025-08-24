const express = require('express');
const router = express.Router();
const {
    setAvailability,
    updateAvailabilitySlot,
    deleteAvailabilitySlot,
    getDoctorAvailability,
    getAllInstitutionDoctorsAvailabilities,
    getDoctorAvailabilityAtInstitution
} = require('../controllers/availabilityController');
const {
    authenticate, authorize,
    verifyInstitutionAdminInstitutionAdmin,
    verifyInstitutionManager, verifyInstitutionStaff
} = require('../middleware/authMiddleware');
const { verify } = require('jsonwebtoken');

// Institution staff routes (set and manage availability)
router.post(
  '/set',
  authenticate,
  authorize(['institution_staff']),
  verifyInstitutionStaff,
  setAvailability
);

router.patch(
  '/:slotId',
  authenticate,
  authorize(['institution_staff']),
  updateAvailabilitySlot
);

router.delete(
  '/:slotId',
  authenticate,
  authorize(['institution_staff']),
  deleteAvailabilitySlot
);

// View routes
router.get(
  '/doctor/:doctorId',
  authenticate,
  getDoctorAvailability
);

router.get(
  '/institution/:institutionId',
  authenticate,
  getAllInstitutionDoctorsAvailabilities
);

router.get('/:doctorId/institution/:institutionId', getDoctorAvailabilityAtInstitution);


module.exports = router;
