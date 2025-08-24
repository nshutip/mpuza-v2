const express = require('express');
const router = express.Router();
const { diagnose } = require('../controllers/diagnosisController');
const { authenticate, authorize, verifyPatient } = require('../middleware/authMiddleware');

router.use(authenticate)

router.post('/', verifyPatient, diagnose);

module.exports = router;
