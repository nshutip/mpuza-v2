const express = require('express');
const router = express.Router();
const {createSymptom, getAllSymptoms, getSymptomById,updateSymptom, deleteSymptom} = require('../controllers/symptomController');
const {authenticate, authorize} = require('../middleware/authMiddleware');

// Protected routes
router.use(authenticate);

router.get('/',getAllSymptoms);

router.post('/', authorize(['platform_admin']),createSymptom);
router.get('/:id', authorize(['platform_admin']),getSymptomById);
router.put('/:id', authorize(['platform_admin']),updateSymptom);
router.delete('/:id', authorize(['platform_admin']),deleteSymptom);

module.exports = router;
