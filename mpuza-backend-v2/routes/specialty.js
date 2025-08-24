const express = require('express');
const router = express.Router();
const {
    createSpecialty,
    getAllSpecialties,
    updateSpecialty,
    deleteSpecialty,
    getDoctorSpecialties,
    getDoctorsBySpecialty,
    addSpecialtyToDoctor,
    assignSpecialtiesToDoctor,
    removeSpecialtyFromDoctor
} = require('../controllers/specialtyController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

// 🔐 All routes below require authentication
router.use(authenticate);

// All routes require platform admin access
router.post('/', authorize('platform_admin'), createSpecialty);
// router.get('/', authorize('platform_admin'), getAllSpecialties);
router.get('/', getAllSpecialties);
router.put('/:id', authorize('platform_admin'), updateSpecialty);
router.delete('/:id', authorize('platform_admin'), deleteSpecialty);

// ✅ Assign multiple specialties to a doctor
router.post('/doctors/:doctor_id/specialties', authorize('platform_admin'), assignSpecialtiesToDoctor);

// ✅ Get doctor's specialties
router.get('/doctors/:doctor_id/specialties', getDoctorSpecialties);

// ✅ Get doctors by specialty name
router.get('/:specialty_name/doctors', getDoctorsBySpecialty);

// ✅ Add single specialty to doctor
router.post('/doctor/:doctorId', addSpecialtyToDoctor);

// ✅ Remove specialty from doctor
router.delete('/doctor/:doctorId/specialty/:specialtyId', authorize('platform_admin'), removeSpecialtyFromDoctor);

module.exports = router;
