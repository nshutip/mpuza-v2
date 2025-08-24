const { Institution, Service, InstitutionService, PlatformAdmin, InstitutionStaff, Doctor, Patient, Appointment, User } = require('../models');
const { Op } = require('sequelize');

// Create a new institution — Only for super-admins
exports.createInstitution = async (req, res) => {
  const {
    name,
    type,
    email,
    phone,
    website,
    logo_url,
    description,
    address_line,
    city,
    district,
    country,
    latitude,
    longitude,
    operating_hours
  } = req.body;

  try {
    const institution = await Institution.create({
      name,
      type,
      email,
      phone,
      website,
      logo_url,
      description,
      address_line,
      city,
      district,
      country,
      latitude,
      longitude,
      operating_hours,
      is_active: true
    });

    return res.status(201).json({
      message: 'Institution created successfully',
      institution
    });
  } catch (error) {
    console.error('Error creating institution:', error);
    return res.status(500).json({ message: 'Failed to create institution', error });
  }
};

// Fetch all institutions (with optional filtering later)
exports.getAllInstitutions = async (req, res) => {
  try {
    const institutions = await Institution.findAll({
      include: [
        { model: PlatformAdmin, as: 'verifier', attributes: ['id', 'name', 'email'] }
      ],
      order: [['created_at', 'DESC']]
    });

    return res.status(200).json({ institutions });
  } catch (error) {
    console.error('Error fetching institutions:', error);
    return res.status(500).json({ message: 'Failed to fetch institutions' });
  }
};

// Fetch a specific institution by ID
exports.getInstitutionById = async (req, res) => {
  const { id } = req.params;

  try {
    const institution = await Institution.findByPk(id);
    if (!institution) {
      return res.status(404).json({ message: 'Institution not found' });
    }

    return res.status(200).json({ institution });
  } catch (error) {
    console.error('Error fetching institution:', error);
    return res.status(500).json({ message: 'Failed to fetch institution' });
  }
};

// Update institution details — allowed for super-admin or institution admin
exports.updateInstitution = async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  try {
    const institution = await Institution.findByPk(id);
    if (!institution) {
      return res.status(404).json({ message: 'Institution not found' });
    }

    await institution.update(updates);
    return res.status(200).json({ message: 'Institution updated successfully', institution });
  } catch (error) {
    console.error('Error updating institution:', error);
    return res.status(500).json({ message: 'Failed to update institution' });
  }
};

// Delete institution — Only for super-admin
exports.deleteInstitution = async (req, res) => {
  const { id } = req.params;

  try {
    const institution = await Institution.findByPk(id);
    if (!institution) {
      return res.status(404).json({ message: 'Institution not found' });
    }

    await institution.destroy();
    return res.status(204).send();
  } catch (error) {
    console.error('Error deleting institution:', error);
    return res.status(500).json({ message: 'Failed to delete institution' });
  }
};

exports.getDoctorsByInstitution = async (req, res) => {
  try {
    const { institution_id } = req.params;

    const institution = await Institution.findByPk(institution_id, {
      include: [
        {
          model: Doctor,
          through: {
            attributes: ['activated', 'created_at']
          },
          attributes: ['id', 'user_id'],
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['first_name', 'last_name', 'email']
            }
          ]
        }
      ]
    });

    if (!institution) return res.status(404).json({ message: 'Institution not found' });

    return res.status(200).json({ doctors: institution.Doctors });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to retrieve doctors', error: err.message });
  }
};

// Assign a service to an institution
exports.addServiceToInstitution = async (req, res) => {
  const { institution_id } = req.params;
  const { service_id, price } = req.body;

  if (!service_id || !price) {
    return res.status(400).json({ message: 'service_id and price are required' });
  }

  try {
    // Validate institution
    const institution = await Institution.findByPk(institution_id);
    if (!institution) {
      return res.status(404).json({ message: 'Institution not found' });
    }

    // Validate service
    const service = await Service.findByPk(service_id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    // Check if already exists
    const existing = await InstitutionService.findOne({
      where: { institution_id, service_id }
    });
    if (existing) {
      return res.status(409).json({ message: 'Service already assigned to this institution' });
    }

    // Create the InstitutionService entry
    const institutionService = await InstitutionService.create({
      institution_id,
      service_id,
      price
    });

    return res.status(201).json({
      message: 'Service added to institution successfully',
      institutionService
    });
  } catch (error) {
    console.error('Error adding service to institution:', error);
    return res.status(500).json({ message: 'Failed to add service to institution', error });
  }
};

// controllers/institutionController.js
const { sequelize } = require('../models');

exports.getNearbyInstitutions = async (req, res) => {
  try {
    const { lat, lng, radius = 10 } = req.query; // radius in km

    console.log(req.query)

    if (!lat || !lng) {
      return res.status(400).json({ message: "Latitude and longitude are required." });
    }

    const institutions = await sequelize.query    (`
      SELECT *
      FROM (
        SELECT *, COALESCE ((
          6371 * acos(
            cos(radians(${lat})) * cos(radians(latitude)) *
            cos(radians(longitude) - radians(${lng})) +
            sin(radians(${lat})) * sin(radians(latitude))
          )
        ), 0) AS distance
        FROM institutions
      ) AS sub
      WHERE distance < ${radius}
      ORDER BY distance ASC
    `, { type: sequelize.QueryTypes.SELECT })
    // (
    //   `SELECT *, (
    //     6371 * acos(
    //       cos(radians(:lat)) * cos(radians(latitude)) *
    //       cos(radians(longitude) - radians(:lng)) +
    //       sin(radians(:lat)) * sin(radians(latitude))
    //     )
    //   ) AS distance
    //   FROM institutions
    //   HAVING distance < :radius
    //   ORDER BY distance ASC`,
    //   {
    //     replacements: { lat, lng, radius },
    //     type: sequelize.QueryTypes.SELECT
    //   }
    // );

    console.log(institutions)

    res.json(institutions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching nearby institutions." });
  }
};

// Get institution admin dashboard data
exports.getInstitutionAdminDashboard = async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // Get the user's institution
    const userStaff = await InstitutionStaff.findOne({
      where: { user_id: userId },
      include: [{ model: Institution, as: 'institution' }]
    });

    if (!userStaff || !userStaff.institution) {
      return res.status(404).json({ message: 'Institution not found for this user' });
    }

    const institutionId = userStaff.institution.id;

    // Get basic institution info
    const institution = await Institution.findByPk(institutionId, {
      attributes: ['id', 'name', 'type', 'city', 'district', 'country']
    });

    // Get counts
    const [totalStaff, totalDoctors, totalPatients, totalAppointments, todayAppointments] = await Promise.all([
      InstitutionStaff.count({ where: { institution_id: institutionId } }),
      Doctor.count({ 
        include: [{ 
          model: Institution, 
          as: 'institutions', 
          where: { id: institutionId } 
        }]
      }),
      Patient.count(), // Total patients in the system
      Appointment.count({ 
        where: { institution_id: institutionId } 
      }),
      Appointment.count({ 
        where: { 
          institution_id: institutionId,
          appointment_date: new Date().toISOString().split('T')[0]
        }
      })
    ]);

    const dashboardData = {
      name: institution.name,
      location: `${institution.city}, ${institution.district}`,
      totalStaff,
      totalDoctors,
      totalPatients,
      totalAppointments,
      todayAppointments
    };

    res.json(dashboardData);
  } catch (error) {
    console.error('Error fetching institution admin dashboard:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard data' });
  }
};

// Get recent staff members for institution
exports.getInstitutionRecentStaff = async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // Get the user's institution
    const userStaff = await InstitutionStaff.findOne({
      where: { user_id: userId },
      include: [{ model: Institution, as: 'institution' }]
    });

    if (!userStaff || !userStaff.institution) {
      return res.status(404).json({ message: 'Institution not found for this user' });
    }

    const institutionId = userStaff.institution.id;

    const recentStaff = await InstitutionStaff.findAll({
      where: { institution_id: institutionId },
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'first_name', 'last_name', 'email']
      }],
      order: [['created_at', 'DESC']],
      limit: 5
    });

    res.json(recentStaff);
  } catch (error) {
    console.error('Error fetching recent staff:', error);
    res.status(500).json({ message: 'Failed to fetch recent staff' });
  }
};

// Get recent appointments for institution
exports.getInstitutionRecentAppointments = async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // Get the user's institution
    const userStaff = await InstitutionStaff.findOne({
      where: { user_id: userId },
      include: [{ model: Institution, as: 'institution' }]
    });

    if (!userStaff || !userStaff.institution) {
      return res.status(404).json({ message: 'Institution not found for this user' });
    }

    const institutionId = userStaff.institution.id;

    const recentAppointments = await Appointment.findAll({
      where: { institution_id: institutionId },
      include: [
        {
          model: Patient,
          include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name'] }]
        },
        {
          model: Doctor,
          include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name'] }]
        }
      ],
      order: [['appointment_date', 'DESC'], ['appointment_time', 'ASC']],
      limit: 5
    });

    res.json(recentAppointments);
  } catch (error) {
    console.error('Error fetching recent appointments:', error);
    res.status(500).json({ message: 'Failed to fetch recent appointments' });
  }
};

// Get institution statistics
exports.getInstitutionStats = async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // Get the user's institution
    const userStaff = await InstitutionStaff.findOne({
      where: { user_id: userId },
      include: [{ model: Institution, as: 'institution' }]
    });

    if (!userStaff || !userStaff.institution) {
      return res.status(404).json({ message: 'Institution not found for this user' });
    }

    const institutionId = userStaff.institution.id;

    // Get various statistics
    const [staffStats, doctorStats, appointmentStats, serviceStats] = await Promise.all([
      // Staff statistics
      InstitutionStaff.findAll({
        where: { institution_id: institutionId },
        attributes: [
          'role',
          [InstitutionStaff.sequelize.fn('COUNT', InstitutionStaff.sequelize.col('id')), 'count']
        ],
        group: ['role']
      }),

      // Doctor statistics by specialty
      Doctor.findAll({
        include: [{
          model: Institution,
          as: 'institutions',
          where: { id: institutionId }
        }],
        attributes: [
          [Doctor.sequelize.fn('COUNT', Doctor.sequelize.col('Doctor.id')), 'count']
        ]
      }),

      // Appointment statistics by status
      Appointment.findAll({
        where: { institution_id: institutionId },
        attributes: [
          'status',
          [Appointment.sequelize.fn('COUNT', Appointment.sequelize.col('id')), 'count']
        ],
        group: ['status']
      }),

      // Service statistics
      InstitutionService.count({
        where: { institution_id: institutionId }
      })
    ]);

    const stats = {
      staff: staffStats,
      doctors: doctorStats[0]?.dataValues?.count || 0,
      appointments: appointmentStats,
      services: serviceStats
    };

    res.json(stats);
  } catch (error) {
    console.error('Error fetching institution stats:', error);
    res.status(500).json({ message: 'Failed to fetch institution statistics' });
  }
};
