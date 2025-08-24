const { User, Patient, sequelize } = require('../models');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

exports.registerPatient = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { first_name, last_name, email, phone, password } = req.body;

    if (!first_name || !last_name || !email || !phone || !password) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();

    const existingUser = await User.findOne({ where: { email: normalizedEmail } });
    if (existingUser) {
      return res.status(400).json({ message: 'A user already exists with this email' });
    }

    const existingPhone = await User.findOne({ where: { phone: trimmedPhone } });
    if (existingPhone) {
      return res.status(400).json({ message: 'A user already exists with this phone number' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      email: normalizedEmail,
      phone: trimmedPhone,
      role: 'patient',
      password_hash: hashedPassword
    }, { transaction: t });

    await Patient.create({
      user_id: user.id
      // Add more patient-specific fields here later if needed
    }, { transaction: t });

    await t.commit();

    return res.status(201).json({
      message: 'Patient registered successfully',
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        full_name: `${user.first_name} ${user.last_name}`
      }
    });

  } catch (err) {
    await t.rollback();
    console.error(err);
    return res.status(500).json({ message: 'Patient registration failed', error: err.message });
  }
};


exports.getOwnProfile = async (req, res) => {
    try {
      const userId = req.user.id;
  
      const user = await User.findByPk(userId, {
        attributes: ['id', 'email', 'first_name', 'last_name', 'phone', 'role'],
        include: [{ model: Patient, attributes: ['id'] }]
      });
  
      if (!user || user.role !== 'patient') {
        return res.status(404).json({ message: 'Patient not found' });
      }
  
      res.json({ user });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Failed to fetch profile' });
    }
};

exports.updateOwnProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      first_name,
      last_name,
      gender,
      dob,
      phone,
      national_id,
      address_line,
      city,
      district,
      country
    } = req.body;

    const user = await User.findByPk(userId);
    if (!user || user.role !== 'patient') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Handle email change if applicable
    if (email && email.toLowerCase() !== user.email) {
      const existing = await User.findOne({ where: { email: email.toLowerCase() } });
      if (existing) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }

    // Update User info
    await user.update({
      first_name: first_name ?? user.first_name,
      last_name: last_name ?? user.last_name,
      email: email ? email.toLowerCase() : user.email
    });

    // Update Patient info
    const patient = await Patient.findOne({ where: { user_id: userId } });

    if (patient) {
      await patient.update({
        gender: gender ?? patient.gender,
        dob: dob ?? patient.dob,
        phone: phone ?? patient.phone,
        national_id: national_id ?? patient.national_id,
        address_line: address_line ?? patient.address_line,
        city: city ?? patient.city,
        district: district ?? patient.district,
        country: country ?? patient.country
      });
    }

    return res.status(200).json({
      message: 'Profile updated successfully',
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name
      },
      patient: patient
    });

  } catch (err) {
    console.error('Error updating profile:', err);
    return res.status(500).json({ message: 'Failed to update profile', error: err.message });
  }
};


exports.changePassword = async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user.id;
  
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: 'Both current and new passwords are required' });
      }
  
      const user = await User.findByPk(userId);
  
      const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
      if (!isMatch) {
        return res.status(401).json({ message: 'Current password is incorrect' });
      }
  
      const newHash = await bcrypt.hash(newPassword, 10);
      await user.update({ password_hash: newHash });
  
      res.json({ message: 'Password changed successfully' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Failed to change password' });
    }
};
  

exports.initiatePasswordReset = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const user = await User.findOne({ where: { email: email.toLowerCase() } });
    if (!user) return res.status(404).json({ message: 'No user found with this email' });

    const token = crypto.randomBytes(32).toString('hex');
    const expiry = Date.now() + 1000 * 60 * 30; // 30 mins

    await user.update({
      reset_token: token,
      reset_token_expires: new Date(expiry)
    });

    // Replace this with actual email sending
    console.log(`Send email with reset link: /reset-password?token=${token}`);

    res.json({ message: 'Password reset initiated. Check your email.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to initiate password reset' });
  }
};


exports.resetPasswordWithToken = async (req, res) => {
    try {
      const { token, newPassword } = req.body;
  
      if (!token || !newPassword) {
        return res.status(400).json({ message: 'Token and new password are required' });
      }
  
      const user = await User.findOne({
        where: {
          reset_token: token,
          reset_token_expires: { [Op.gt]: new Date() }
        }
      });
  
      if (!user) {
        return res.status(400).json({ message: 'Invalid or expired reset token' });
      }
  
      const hashedPassword = await bcrypt.hash(newPassword, 10);
  
      await user.update({
        password_hash: hashedPassword,
        reset_token: null,
        reset_token_expires: null
      });
  
      res.json({ message: 'Password reset successful' });
  
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Failed to reset password' });
    }
};
 
exports.deactivateOwnAccount = async (req, res) => {
    try {
      const userId = req.user.id;
  
      const user = await User.findByPk(userId);
  
      if (!user || user.role !== 'patient') {
        return res.status(404).json({ message: 'Patient not found' });
      }
  
      await user.update({ active: false }); // or `deleted_at: new Date()` if soft-delete strategy
  
      res.json({ message: 'Account deactivated successfully' });
  
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Failed to deactivate account' });
    }
};
  