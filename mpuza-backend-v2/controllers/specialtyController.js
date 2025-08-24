const { Specialty, DoctorSpecialty, Doctor, User } = require('../models');
const { Op } = require('sequelize');
const { v4: uuidv4 } = require('uuid');

// ✅ Create a new specialty (unique by name, case-insensitive)
exports.createSpecialty = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Specialty name is required' });
    }

    const existing = await Specialty.findOne({
      where: { name: { [Op.iLike]: name } }
    });

    if (existing) {
      return res.status(409).json({ message: 'A specialty with this name already exists' });
    }

    const specialty = await Specialty.create({ name, description });

    return res.status(201).json({ message: 'Specialty created successfully', specialty });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to create specialty', error: err.message });
  }
};

// ✅ Get all specialties
exports.getAllSpecialties = async (_req, res) => {
  try {
    const specialties = await Specialty.findAll();
    return res.status(200).json(specialties);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to retrieve specialties', error: err.message });
  }
};

// ✅ Update a specialty
exports.updateSpecialty = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const specialty = await Specialty.findByPk(id);
    if (!specialty) {
      return res.status(404).json({ message: 'Specialty not found' });
    }

    if (name) {
      const exists = await Specialty.findOne({
        where: {
          name: { [Op.iLike]: name },
          id: { [Op.ne]: id }
        }
      });

      if (exists) {
        return res.status(409).json({ message: 'Another specialty with this name already exists' });
      }

      specialty.name = name;
    }

    if (description !== undefined) {
      specialty.description = description;
    }

    await specialty.save();

    return res.status(200).json({ message: 'Specialty updated successfully', specialty });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to update specialty', error: err.message });
  }
};

// ✅ Delete a specialty
exports.deleteSpecialty = async (req, res) => {
  try {
    const { id } = req.params;
    const specialty = await Specialty.findByPk(id);

    if (!specialty) {
      return res.status(404).json({ message: 'Specialty not found' });
    }

    await specialty.destroy();
    return res.status(200).json({ message: 'Specialty deleted successfully' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to delete specialty', error: err.message });
  }
};

// Assign specialties to a doctor (replace existing)
exports.assignSpecialtiesToDoctor = async (req, res) => {
  try {
    const { doctor_id } = req.params;
    const { specialty_ids } = req.body; // Array of UUIDs

    if (!Array.isArray(specialty_ids) || specialty_ids.length === 0) {
      return res.status(400).json({ message: 'At least one specialty ID is required' });
    }

    const doctor = await Doctor.findByPk(doctor_id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Remove existing specialties
    await DoctorSpecialty.destroy({ where: { doctor_id } });

    // Add new specialties
    const newRelations = specialty_ids.map(specialty_id => ({
      id: uuidv4(),
      doctor_id,
      specialty_id,
      created_at: new Date(),
      updated_at: new Date()
    }));

    await DoctorSpecialty.bulkCreate(newRelations);

    return res.status(200).json({ message: 'Specialties assigned to doctor successfully' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to assign specialties', error: err.message });
  }
};


exports.getDoctorSpecialties = async (req, res) => {
  try {
    const { doctor_id } = req.params;

    const doctor = await Doctor.findByPk(doctor_id, {
      include: [
        {
          model: Specialty,
          through: { attributes: [] }, // remove join table attributes
          attributes: ['id', 'name', 'description']
        }
      ]
    });

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    return res.status(200).json({ specialties: doctor.Specialties });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to retrieve doctor specialties', error: err.message });
  }
};

exports.getDoctorsBySpecialty = async (req, res) => {
  try {
    // const { specialty_id } = req.params;
    const {specialty_name} = req.params

    // const specialty = await Specialty.findByPk(specialty_id, {
    const specialty = await Specialty.findOne({ 
      where: { name: specialty_name },
      include: [
        {
          model: Doctor,
          through: { attributes: [] },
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

    if (!specialty) {
      return res.status(404).json({ message: 'Specialty not found' });
    }

    return res.status(200).json({ doctors: specialty.Doctors });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to retrieve doctors by specialty', error: err.message });
  }
};

exports.addSpecialtyToDoctor = async (req, res) => {
  try {
    const doctor_id = req.params.doctorId
    const { specialty_id } = req.body;

    console.log(doctor_id + specialty_id)

    if (!doctor_id || !specialty_id) {
      return res.status(400).json({ message: 'doctor_id and specialty_id are required' });
    }

    // Confirm doctor exists
    const doctorExists = await Doctor.findByPk(doctor_id);
    if (!doctorExists) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Confirm specialty exists
    const specialtyExists = await Specialty.findByPk(specialty_id);
    if (!specialtyExists) {
      return res.status(404).json({ message: 'Specialty not found' });
    }

    // Check if already linked
    const alreadyExists = await DoctorSpecialty.findOne({
      where: { doctor_id, specialty_id }
    });

    if (alreadyExists) {
      return res.status(409).json({ message: 'Specialty already assigned to this doctor' });
    }

    // Create link in pivot table
    await DoctorSpecialty.create({
      id: uuidv4(),
      doctor_id,
      specialty_id,
      created_at: new Date(),
      updated_at: new Date()
    });

    return res.status(201).json({ message: 'Specialty added to doctor successfully' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: 'Failed to add specialty to doctor',
      error: err.message
    });
  }
};

exports.removeSpecialtyFromDoctor = async (req, res) => {
  try {
    const {doctor_id} = req.params.doctorId
    const { specialty_id } = req.body;

    const record = await DoctorSpecialty.findOne({
      where: { doctor_id, specialty_id }
    });

    if (!record) {
      return res.status(404).json({ message: 'Specialty not found for this doctor' });
    }

    await record.destroy();

    return res.status(200).json({ message: 'Specialty removed from doctor successfully' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to remove specialty', error: err.message });
  }
};
