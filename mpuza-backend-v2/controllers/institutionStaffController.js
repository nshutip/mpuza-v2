const { User, InstitutionStaff, Institution } = require('../models');
const { sendAccountConfirmationEmail, hashPassword, generateToken } = require('../utils/authUtils');

// Create institution staff
exports.createInstitutionStaff = async (req, res) => {
  try {
    const creator = req.user; // Authenticated user

    const {
      first_name,
      last_name,
      email,
      phone,
      gender,
      dob,
      national_id,
      address_line,
      city,
      district,
      country,
      role, // 'institution_admin' or 'institution_manager'
      institution_id
    } = req.body;

    // Validate role
    if (!['institution_admin', 'institution_manager'].includes(role)) {
      return res.status(400).json({ error: 'Invalid staff role' });
    }

    // Check institution existence
    const institution = await Institution.findByPk(institution_id);
    if (!institution) return res.status(404).json({ error: 'Institution not found' });

    // Check if email already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) return res.status(409).json({ error: 'Email already in use' });

    // Create inactive user with placeholder password
    const user = await User.create({
      first_name,
      last_name,
      email,
      phone,
      password_hash: await hashPassword(generateToken()), // temp password
      role: 'institution_staff'
    });

    // Create InstitutionStaff record
    await InstitutionStaff.create({
      user_id: user.id,
      institution_id,
      role,
      gender,
      dob,
      national_id,
      address_line,
      city,
      district,
      country
    });

    // Generate token and send email
    const token = generateToken({ userId: user.id }, '24h');
    await sendAccountConfirmationEmail(user.email, token);

    return res.status(201).json({ message: 'Institution staff created. Confirmation email sent.' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

exports.listStaffByInstitution = async (req, res) => {
  try {
    const { institution_id } = req.params;

    const staff = await InstitutionStaff.findAll({
      where: { institution_id },
      include: {
        model: User,
        as: 'user',
        attributes: ['id', 'first_name', 'last_name', 'email', 'phone', 'role']
      },
      order: [['created_at', 'DESC']]
    });

    return res.status(200).json({ staff });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Could not fetch institution staff', error: err.message });
  }
};

exports.updateOwnProfile = async (req, res) => {
    try {
      const userId = req.user.userId; // Use userId from JWT payload
  
      const {
        first_name,
        last_name,
        email,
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
      if (!user || user.role !== 'institution_staff') {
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
  
      // Update Institution Staff info
      const institution_staff = await InstitutionStaff.findOne({ where: { user_id: userId } });
  
      if (institution_staff) {
        await institution_staff.update({
          gender: gender ?? institution_staff.gender,
          dob: dob ?? institution_staff.dob,
          phone: phone ?? institution_staff.phone,
          national_id: national_id ?? institution_staff.national_id,
          address_line: address_line ?? institution_staff.address_line,
          city: city ?? institution_staff.city,
          district: district ?? institution_staff.district,
          country: country ?? institution_staff.country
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
        institution_staff: institution_staff
      });
  
    } catch (err) {
      console.error('Error updating profile:', err);
      return res.status(500).json({ message: 'Failed to update profile', error: err.message });
    }
};

exports.toggleStaffActivation = async (req, res) => {
    try {
      const { staff_id } = req.params;
  
      const staff = await InstitutionStaff.findByPk(staff_id);
      if (!staff) {
        return res.status(404).json({ message: 'Staff member not found' });
      }
  
      staff.activated = !staff.activated;
      await staff.save();
  
      return res.status(200).json({ 
        message: `Staff account ${staff.activated ? 'activated' : 'deactivated'} successfully`,
        activated: staff.activated 
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to toggle staff activation', error: err.message });
    }
};

// Get staff member by ID
exports.getStaffById = async (req, res) => {
  try {
    const { id } = req.params;

    const staff = await InstitutionStaff.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'email', 'phone', 'role']
        },
        {
          model: Institution,
          as: 'institution',
          attributes: ['id', 'name', 'type']
        }
      ]
    });

    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found' });
    }

    return res.status(200).json({ staff });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Could not fetch staff member', error: err.message });
  }
};

// Update staff member (admin only)
exports.updateStaff = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      first_name,
      last_name,
      email,
      phone,
      gender,
      dob,
      national_id,
      address_line,
      city,
      district,
      country,
      role,
      activated
    } = req.body;

    const staff = await InstitutionStaff.findByPk(id, {
      include: [{ model: User, as: 'user' }]
    });

    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found' });
    }

    // Update User info
    if (staff.user) {
      await staff.user.update({
        first_name: first_name ?? staff.user.first_name,
        last_name: last_name ?? staff.user.last_name,
        email: email ?? staff.user.email,
        phone: phone ?? staff.user.phone
      });
    }

    // Update InstitutionStaff info
    await staff.update({
      gender: gender ?? staff.gender,
      dob: dob ?? staff.dob,
      national_id: national_id ?? staff.national_id,
      address_line: address_line ?? staff.address_line,
      city: city ?? staff.city,
      district: district ?? staff.district,
      country: country ?? staff.country,
      role: role ?? staff.role,
      activated: activated !== undefined ? activated : staff.activated
    });

    return res.status(200).json({
      message: 'Staff member updated successfully',
      staff
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to update staff member', error: err.message });
  }
};

// Delete staff member
exports.deleteStaff = async (req, res) => {
  try {
    const { id } = req.params;

    const staff = await InstitutionStaff.findByPk(id, {
      include: [{ model: User, as: 'user' }]
    });

    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found' });
    }

    // Delete the user (this will cascade to InstitutionStaff)
    if (staff.user) {
      await staff.user.destroy();
    }

    return res.status(200).json({ message: 'Staff member deleted successfully' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to delete staff member', error: err.message });
  }
};
  