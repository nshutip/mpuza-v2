const express = require('express');
const router = express.Router();
const {
    createInstitution, 
    deleteInstitution, 
    getAllInstitutions,
    getInstitutionById,
    updateInstitution,
    getDoctorsByInstitution,
    getNearbyInstitutions,
    getInstitutionAdminDashboard,
    getInstitutionRecentStaff,
    getInstitutionRecentAppointments,
    getInstitutionStats,
    addServiceToInstitution
} = require('../controllers/institutionController');
const { authenticate, authorize, verifyInstitutionStaff,verifyInstitutionAdmin } = require('../middleware/authMiddleware');

// 🔐 All routes below require authentication
router.use(authenticate);

// 📌 Super-admin only: Create & Delete
router.post('/', authorize('platform_admin'), createInstitution);
router.delete('/:id', authorize('platform_admin'), deleteInstitution);

// 📌 Public or authenticated users: Read
router.get('/', getAllInstitutions);
router.get('/nearby', getNearbyInstitutions);
router.get('/:id', getInstitutionById);

// 🛠️ Admin-level update (could be super-admin or institution-admin in future)
router.put('/:id', authorize('platform_admin', 'institution_admin'), updateInstitution);

router.get('/:id/doctors', getDoctorsByInstitution);

// ✅ Add service to institution (Institution Admin or Platform Admin)
router.post('/:id/services', authorize('institution_admin', 'platform_admin'), addServiceToInstitution);

// Institution Admin Dashboard Routes
router.get('/admin/dashboard', authorize('institution_staff'), getInstitutionAdminDashboard);
router.get('/admin/recent-staff', authorize('institution_staff'), getInstitutionRecentStaff);
router.get('/admin/recent-appointments', authorize('institution_staff'), getInstitutionRecentAppointments);
router.get('/admin/stats', authorize('institution_staff'), getInstitutionStats);

module.exports = router;
