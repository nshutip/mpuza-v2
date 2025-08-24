const express = require('express');
const router = express.Router();
const {
  registerPatient,
  getOwnProfile,
  updateOwnProfile,
  changePassword,
  initiatePasswordReset,
  resetPassword,
  deactivateOwnAccount,
  resetPasswordWithToken
} = require('../controllers/patientController');

const {authenticate} = require('../middleware/authMiddleware');

// 🔐 Public Routes
router.post('/register', registerPatient);
router.post('/forgot-password', initiatePasswordReset);
router.post('/reset-password', resetPasswordWithToken);

// 🔐 Authenticated Patient Routes
router.get('/me', authenticate, getOwnProfile);
router.put('/profile', authenticate, updateOwnProfile);
router.put('/change-password', authenticate, changePassword);
router.put('/deactivate', authenticate, deactivateOwnAccount);

module.exports = router;
