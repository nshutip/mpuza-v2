const express = require('express');
const router = express.Router();

const {
    getInstitutionServices, addServiceToInstitution,
    createAndAddServiceToInstitution, updateInstitutionService,
    deleteInstitutionService
} = require('../controllers/institutionServiceController');
const { 
    authenticate, authorize, 
    verifyInstitutionAdmin
} = require('../middleware/authMiddleware');

// All routes require authentication
router.use(authenticate);

// 🔒 Only institution admins can manage services
// Add middleware like `authorize('institution_admin')` if available

// List all services offered by a specific institution
router.get('/institution/:institutionId', getInstitutionServices);

// Add an existing global service to the institution
router.post('/add-existing', verifyInstitutionAdmin, addServiceToInstitution);

// Create a new global service and add it to the institution
router.post('/create-new', verifyInstitutionAdmin, createAndAddServiceToInstitution);

// Update an institution-specific service (e.g., price)
router.patch('/:id', verifyInstitutionAdmin, updateInstitutionService);

// Remove a service from an institution
router.delete('/:id', verifyInstitutionAdmin, deleteInstitutionService);

module.exports = router;
