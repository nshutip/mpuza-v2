const express = require('express');
const router = express.Router();
const {createCondition, getAllConditions, getConditionById, updateCondition, deleteCondition} = require('../controllers/conditionController');
const {authenticate, authorize} = require('../middleware/authMiddleware');

// Public access for diagnosis process
router.get('/', getAllConditions);

// Admin-only routes
router.use(authenticate);
router.post('/', authorize(['platform_admin']), createCondition);
router.get('/:id', authorize(['platform_admin']), getConditionById);
router.put('/:id', authorize(['platform_admin']), updateCondition);
router.delete('/:id', authorize(['platform_admin']), deleteCondition);

module.exports = router;
