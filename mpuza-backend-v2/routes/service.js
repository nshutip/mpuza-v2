const express = require('express');
const router = express.Router();

const {createService, updateService, deleteService, getAllServices, getServiceById} = require('../controllers/serviceController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

// Public: Get all services
router.get('/', getAllServices);

// Public: Get a single service by ID
router.get('/:serviceId', getServiceById);

// Platform Admin only routes
router.post('/', authenticate, authorize('platform_admin'), createService);
router.patch('/:serviceId', authenticate, authorize('platform_admin'), updateService);
router.delete('/:serviceId', authenticate, authorize('platform_admin'), deleteService);

module.exports = router;
