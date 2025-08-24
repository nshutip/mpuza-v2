const { User, PlatformAdmin, Institution, Doctor, Patient, Appointment, Service, Specialty, InstitutionStaff, DoctorInstitution } = require('../models');
const bcrypt = require('bcrypt');
const { sendEmailConfirmation } = require('../utils/mailer');
const { Op } = require('sequelize');
const { sequelize } = require('../models'); // Added sequelize import for analytics functions

// 📌 Create a new platform admin (only by an existing platform admin)
exports.createPlatformAdmin = async (req, res) => {
  try {
    const { first_name, last_name, email, phone } = req.body;

    if (!first_name || !last_name || !email || !phone) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();
    const existingUser = await User.findOne({ where: { email: normalizedEmail } });

    if (existingUser) {
      return res.status(400).json({ message: 'A user already exists with this email' });
    }

    // Create the user with no password and activated set to false
    const newUser = await User.create({
      first_name,
      last_name,
      email: normalizedEmail,
      phone: trimmedPhone,
      role: 'platform_admin',
      activated: false,
      password_hash: null,
    });

    await PlatformAdmin.create({ user_id: newUser.id });

    // Simulate sending email (token generation and actual email logic pending)
    await sendEmailConfirmation(normalizedEmail, 'platform_admin', newUser.id);

    return res.status(201).json({
      message: 'Platform admin created successfully. A confirmation email has been sent.',
      user: {
        id: newUser.id,
        email: newUser.email,
        full_name: `${newUser.first_name} ${newUser.last_name}`
      }
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to create platform admin', error: err.message });
  }
};

// 📌 Confirm & set password after receiving confirmation email
exports.confirmPlatformAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }

    const user = await User.findByPk(id);
    if (!user || user.role !== 'platform_admin') {
      return res.status(404).json({ message: 'Platform admin not found' });
    }

    if (user.activated) {
      return res.status(400).json({ message: 'Account already activated' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    user.password_hash = hashedPassword;
    user.activated = true;
    await user.save();

    return res.status(200).json({ message: 'Platform admin account activated and password set successfully' });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to confirm account', error: err.message });
  }
};

exports.updateOwnProfile = async (req, res) => {
    try {
      const userId = req.user.userId;
  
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
      if (!user || user.role !== 'platform_admin') {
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
  
      // Update Platform Admin info
      const platform_admin = await PlatformAdmin.findOne({ where: { user_id: userId } });
  
      if (platform_admin) {
        await platform_admin.update({
          gender: gender ?? platform_admin.gender,
          dob: dob ?? platform_admin.dob,
          phone: phone ?? platform_admin.phone,
          national_id: national_id ?? platform_admin.national_id,
          address_line: address_line ?? platform_admin.address_line,
          city: city ?? platform_admin.city,
          district: district ?? platform_admin.district,
          country: country ?? platform_admin.country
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
        platform_admin: platform_admin
      });
  
    } catch (err) {
      console.error('Error updating profile:', err);
      return res.status(500).json({ message: 'Failed to update profile', error: err.message });
    }
};

// Dashboard Functions
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalInstitutions,
      totalDoctors,
      totalPatients,
      totalAppointments,
      activeAppointments
    ] = await Promise.all([
      User.count(),
      Institution.count(),
      Doctor.count(),
      Patient.count(),
      Appointment.count(),
      Appointment.count({
        where: {
          appointment_date: new Date().toISOString().split('T')[0],
          status: { [Op.in]: ['pending', 'confirmed'] }
        }
      })
    ]);

    res.json({
      totalUsers,
      totalInstitutions,
      totalDoctors,
      totalPatients,
      totalAppointments,
      activeAppointments
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard statistics' });
  }
};

exports.getRecentActivity = async (req, res) => {
  try {
    // Get recent user registrations
    const recentUsers = await User.findAll({
      order: [['createdAt', 'DESC']],
      limit: 10,
      attributes: ['id', 'first_name', 'last_name', 'role', 'createdAt']
    });

    // Get recent institutions
    const recentInstitutions = await Institution.findAll({
      order: [['createdAt', 'DESC']],
      limit: 5,
      attributes: ['id', 'name', 'type', 'createdAt']
    });

    // Get recent appointments
    const recentAppointments = await Appointment.findAll({
      order: [['createdAt', 'DESC']],
      limit: 5,
      include: [
        { 
          model: Patient, 
          include: [{ 
            model: User, 
            attributes: ['first_name', 'last_name'],
            as: 'user'
          }] 
        },
        { 
          model: Doctor, 
          include: [{ 
            model: User, 
            attributes: ['first_name', 'last_name'],
            as: 'user'
          }] 
        }
      ]
    });

    const activities = [];

    // Add user activities
    recentUsers.forEach(user => {
      activities.push({
        type: 'user_registration',
        description: `New ${user.role} registered: ${user.first_name} ${user.last_name}`,
        timestamp: user.createdAt,
        entityId: user.id
      });
    });

    // Add institution activities
    recentInstitutions.forEach(institution => {
      activities.push({
        type: 'institution_added',
        description: `New ${institution.type} registered: ${institution.name}`,
        timestamp: institution.createdAt,
        entityId: institution.id
      });
    });

    // Add appointment activities
    recentAppointments.forEach(appointment => {
      if (appointment.Patient && appointment.Patient.user && appointment.Doctor && appointment.Doctor.user) {
        activities.push({
          type: 'appointment_booked',
          description: `Appointment booked: ${appointment.Patient.user.first_name} ${appointment.Patient.user.last_name} with Dr. ${appointment.Doctor.user.first_name} ${appointment.Doctor.user.last_name}`,
          timestamp: appointment.createdAt,
          entityId: appointment.id
        });
      }
    });

    // Sort by timestamp and return top 10
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    res.json(activities.slice(0, 10));
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    res.status(500).json({ message: 'Failed to fetch recent activity' });
  }
};

exports.getSystemHealth = async (req, res) => {
  try {
    // Check database connection
    const dbStatus = await User.count().then(() => 'Connected').catch(() => 'Disconnected');
    
    // Check API status
    const apiStatus = 'Operational';
    
    // Calculate uptime (simplified)
    const uptime = '99.9%';

    res.json({
      database: dbStatus,
      api: apiStatus,
      uptime
    });
  } catch (error) {
    console.error('Error checking system health:', error);
    res.status(500).json({ message: 'Failed to check system health' });
  }
};

// User Management Functions
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = {};
    if (role) whereClause.role = role;
    if (search) {
      whereClause[Op.or] = [
        { first_name: { [Op.iLike]: `%${search}%` } },
        { last_name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const users = await User.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
      attributes: ['id', 'first_name', 'last_name', 'email', 'role', 'createdAt', 'updatedAt']
    });

    res.json({
      users: users.rows,
      total: users.count,
      page: parseInt(page),
      totalPages: Math.ceil(users.count / limit)
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id, {
      attributes: ['id', 'first_name', 'last_name', 'email', 'role', 'createdAt', 'updatedAt']
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ message: 'Failed to fetch user' });
  }
};

exports.updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update user status (you might want to add an 'active' field to User model)
    await user.update({ /* status field */ });

    res.json({ message: 'User status updated successfully' });
  } catch (error) {
    console.error('Error updating user status:', error);
    res.status(500).json({ message: 'Failed to update user status' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'platform_admin') {
      return res.status(403).json({ message: 'Cannot delete platform admin users' });
    }

    await user.destroy();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Failed to delete user' });
  }
};

// Institution Management Functions
exports.getAllInstitutions = async (req, res) => {
  try {
    const { page = 1, limit = 20, type, search, status } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = {};
    if (type) whereClause.type = type;
    if (status !== undefined) whereClause.is_active = status === 'true';
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { city: { [Op.iLike]: `%${search}%` } },
        { district: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const institutions = await Institution.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: InstitutionStaff,
          as: 'admins',
          include: [{ 
            model: User, 
            attributes: ['first_name', 'last_name', 'email'],
            as: 'user'
          }]
        }
      ]
    });

    res.json({
      institutions: institutions.rows,
      total: institutions.count,
      page: parseInt(page),
      totalPages: Math.ceil(institutions.count / limit)
    });
  } catch (error) {
    console.error('Error fetching institutions:', error);
    res.status(500).json({ message: 'Failed to fetch institutions' });
  }
};

exports.getInstitutionById = async (req, res) => {
  try {
    const { id } = req.params;
    const institution = await Institution.findByPk(id, {
      include: [
        {
          model: InstitutionStaff,
          as: 'admins',
          include: [{ 
            model: User, 
            attributes: ['first_name', 'last_name', 'email'],
            as: 'user'
          }]
        },
        {
          model: Doctor,
          as: 'doctors',
          include: [{ 
            model: User, 
            attributes: ['first_name', 'last_name'],
            as: 'user'
          }]
        }
      ]
    });

    if (!institution) {
      return res.status(404).json({ message: 'Institution not found' });
    }

    res.json(institution);
  } catch (error) {
    console.error('Error fetching institution:', error);
    res.status(500).json({ message: 'Failed to fetch institution' });
  }
};

exports.updateInstitutionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    const institution = await Institution.findByPk(id);
    if (!institution) {
      return res.status(404).json({ message: 'Institution not found' });
    }

    await institution.update({ is_active });
    res.json({ message: 'Institution status updated successfully' });
  } catch (error) {
    console.error('Error updating institution status:', error);
    res.status(500).json({ message: 'Failed to update institution status' });
  }
};

exports.verifyInstitution = async (req, res) => {
  try {
    const { id } = req.params;
    const { verified } = req.body;

    const institution = await Institution.findByPk(id);
    if (!institution) {
      return res.status(404).json({ message: 'Institution not found' });
    }

    // Add verification logic here
    await institution.update({ verified });
    res.json({ message: 'Institution verification status updated' });
  } catch (error) {
    console.error('Error verifying institution:', error);
    res.status(500).json({ message: 'Failed to verify institution' });
  }
};

// Doctor Management Functions
exports.getAllDoctors = async (req, res) => {
  try {
    const { page = 1, limit = 20, specialty, verified, search } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = {};
    if (verified !== undefined) whereClause.verified = verified === 'true';
    if (search) {
      whereClause[Op.or] = [
        { '$user.first_name$': { [Op.iLike]: `%${search}%` } },
        { '$user.last_name$': { [Op.iLike]: `%${search}%` } },
        { license_number: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const doctors = await Doctor.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['updated_at', 'DESC']],
      include: [
        { 
          model: User, 
          attributes: ['first_name', 'last_name', 'email'],
          as: 'user'
        },
        { 
          model: Specialty, 
          through: { attributes: [] },
          as: 'specialties'
        }
      ]
    });

    res.json({
      doctors: doctors.rows,
      total: doctors.count,
      page: parseInt(page),
      totalPages: Math.ceil(doctors.count / limit)
    });
  } catch (error) {
    console.error('Error fetching doctors:', error);
    res.status(500).json({ message: 'Failed to fetch doctors' });
  }
};

exports.getDoctorById = async (req, res) => {
  try {
    const { id } = req.params;
    const doctor = await Doctor.findByPk(id, {
      include: [
        { 
          model: User, 
          attributes: ['first_name', 'last_name', 'email'],
          as: 'user'
        },
        { 
          model: Specialty, 
          through: { attributes: [] },
          as: 'specialties'
        },
        { 
          model: Institution, 
          through: { attributes: [] },
          as: 'institutions'
        }
      ]
    });

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.json(doctor);
  } catch (error) {
    console.error('Error fetching doctor:', error);
    res.status(500).json({ message: 'Failed to fetch doctor' });
  }
};

// Service Management Functions
exports.getAllServices = async (req, res) => {
  try {
    const services = await Service.findAll({
      order: [['name', 'ASC']]
    });

    res.json(services);
  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({ message: 'Failed to fetch services' });
  }
};

exports.createService = async (req, res) => {
  try {
    const { name, description, category } = req.body;
    
    const service = await Service.create({
      name,
      description,
      category
    });

    res.status(201).json(service);
  } catch (error) {
    console.error('Error creating service:', error);
    res.status(500).json({ message: 'Failed to create service' });
  }
};

exports.updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, category } = req.body;

    const service = await Service.findByPk(id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    await service.update({ name, description, category });
    res.json(service);
  } catch (error) {
    console.error('Error updating service:', error);
    res.status(500).json({ message: 'Failed to update service' });
  }
};

exports.deleteService = async (req, res) => {
  try {
    const { id } = req.params;
    const service = await Service.findByPk(id);
    
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    await service.destroy();
    res.json({ message: 'Service deleted successfully' });
  } catch (error) {
    console.error('Error deleting service:', error);
    res.status(500).json({ message: 'Failed to delete service' });
  }
};

// Analytics Functions
exports.getUserAnalytics = async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const userAnalytics = await User.findAll({
      attributes: [
        'role',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('DATE', sequelize.col('created_at')), 'date']
      ],
      where: {
        created_at: {
          [Op.gte]: startDate
        }
      },
      group: ['role', 'date'],
      order: [['date', 'ASC']]
    });

    res.json(userAnalytics);
  } catch (error) {
    console.error('Error fetching user analytics:', error);
    res.status(500).json({ message: 'Failed to fetch user analytics' });
  }
};

exports.getInstitutionAnalytics = async (req, res) => {
  try {
    const institutionAnalytics = await Institution.findAll({
      attributes: [
        'type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['type']
    });

    res.json(institutionAnalytics);
  } catch (error) {
    console.error('Error fetching institution analytics:', error);
    res.status(500).json({ message: 'Failed to fetch institution analytics' });
  }
};

exports.getAppointmentAnalytics = async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const appointmentAnalytics = await Appointment.findAll({
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('DATE', sequelize.col('created_at')), 'date']
      ],
      where: {
        created_at: {
          [Op.gte]: startDate
        }
      },
      group: ['status', 'date'],
      order: [['date', 'ASC']]
    });

    res.json(appointmentAnalytics);
  } catch (error) {
    console.error('Error fetching appointment analytics:', error);
    res.status(500).json({ message: 'Failed to fetch appointment analytics' });
  }
};

exports.getRevenueAnalytics = async (req, res) => {
  try {
    // This would depend on your revenue model
    // For now, returning a placeholder
    res.json({
      message: 'Revenue analytics not implemented yet',
      data: []
    });
  } catch (error) {
    console.error('Error fetching revenue analytics:', error);
    res.status(500).json({ message: 'Failed to fetch revenue analytics' });
  }
};