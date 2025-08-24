const express = require('express');
const router = express.Router();
const {linkSymptomToCondition, getAllLinks, deleteLink} = require('../controllers/symptomConditionController');
const {authenticate, authorize} = require('../middleware/authMiddleware');

// Protect all routes - platform admin only
router.use(authenticate, authorize(['platform_admin']));

router.post('/', linkSymptomToCondition);
router.get('/', getAllLinks);
router.delete('/:symptomId/:conditionId', deleteLink);

module.exports = router;
