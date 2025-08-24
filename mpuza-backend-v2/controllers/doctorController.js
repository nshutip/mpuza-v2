const { User, Doctor, Institution, DoctorInstitution, Specialty, DoctorSpecialty } = require('../models');
const { hashPassword, generateToken, sendEmail } = require('../utils/authUtils');
const { Op } = require('sequelize');
const { v4: uuidv4 } = require('uuid');

// 1. Create/Register a new doctor (Institution Admin only)
exports.registerDoctor = async (req, res) => {
  try {
    const creator = req.staffDetails

    const { 
        first_name, 
        last_name, 
        email, 
        phone, 
        gender, 
        dob, 
        license_number, 
        national_id, 
        specialties = []
    } = req.body;

    // Check if doctor already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) return res.status(400).json({ message: 'Doctor with this email already exists.' });

    // Create user
    const user = await User.create({
      first_name,
      last_name,
      email,
      phone,
      role: 'doctor',
      is_verified: false
    });

    // Create doctor profile
    const doctor = await Doctor.create({
      user_id: user.id,
      gender,
      dob,
      license_number,
      national_id
    });

    // Link doctor to institution
    await DoctorInstitution.create({
      doctor_id: doctor.id,
      institution_id: creator.institution_id,
      activated: false
    });

    // Link specialties
    if (specialties.length > 0) {
      const bulkSpecialties = specialties.map(specialty_id => ({
        doctor_id: doctor.id,
        specialty_id
      }));
      await DoctorSpecialty.bulkCreate(bulkSpecialties, { ignoreDuplicates: true });
    }

    // Generate activation token (mocked here for now)
    const token = generateToken({ userId: user.id, role: 'doctor' }, '24h');

    // Send invite email
    await sendEmail(email, 'Activate Your Doctor Account', `Click here to activate: https://yourdomain.com/activate?token=${token}`);

    return res.status(201).json({ message: 'Doctor registered and invite sent successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
};


// 2. List doctors under an institution
exports.listDoctorsByInstitution = async (req, res) => {
  try {
    const { institution_id } = req.params;

    const doctors = await DoctorInstitution.findAll({
      where: { institution_id },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['first_name', 'last_name', 'email', 'phone']
        }
      ]
    });

    res.json(doctors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch doctors.' });
  }
};


// 3. Edit doctor profile
exports.updateOwnProfile = async (req, res) => {
    try {
      const userId = req.user.id;
  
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
      if (!user || user.role !== 'doctor') {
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
      const doctor = await Doctor.findOne({ where: { user_id: userId } });
  
      if (doctor) {
        await doctor.update({
          gender: gender ?? doctor.gender,
          dob: dob ?? doctor.dob,
          phone: phone ?? doctor.phone,
          national_id: national_id ?? doctor.national_id,
          address_line: address_line ?? doctor.address_line,
          city: city ?? doctor.city,
          district: district ?? doctor.district,
          country: country ?? doctor.country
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
        doctor: doctor
      });
  
    } catch (err) {
      console.error('Error updating profile:', err);
      return res.status(500).json({ message: 'Failed to update profile', error: err.message });
    }
};


// 4. Activate / Deactivate doctor for an institution
exports.toggleDoctorActivation = async (req, res) => {
  try {
    const user = {}
    const { doctor_id, institution_id } = req.params;
    const { activate } = req.body; // true or false

    const entry = await DoctorInstitution.findOne({ where: { doctor_id, institution_id } });
    if (!entry) return res.status(404).json({ message: 'Doctor not linked to institution.' });

    entry.activated = activate;
    await entry.save();

    res.json({ message: `Doctor has been ${activate ? 'activated' : 'deactivated'} successfully.` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update doctor activation status.' });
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

// 5. Update doctor's specialties
exports.updateDoctorSpecialties = async (req, res) => {
  try {
    const { doctor_id } = req.doctorDetails;
    const { specialties = [] } = req.body;

    // Remove existing specialties
    await DoctorSpecialty.destroy({ where: { doctor_id } });

    // Add new specialties
    const newLinks = specialties.map(specialty_id => ({
      doctor_id,
      specialty_id
    }));

    await DoctorSpecialty.bulkCreate(newLinks);

    res.json({ message: 'Doctor specialties updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update specialties.' });
  }
};

exports.getDoctorInstitutions = async (req, res) => {
  try {
    const { doctor_id } = req.params;

    const doctorInstitutions = await DoctorInstitution.findAll({
      where: { doctor_id },
      include: [
        {
          model: Institution,
          as: 'institution',
          attributes: ['id', 'name', 'address_line', 'email', 'operating_hours']
        }
      ]
    });

    if (!doctorInstitutions || doctorInstitutions.length === 0) {
      return res.status(404).json({ message: 'No institutions found for this doctor' });
    }

    const institutions = doctorInstitutions.map(di => ({
      ...di.institution.toJSON(),
      activated: di.activated,
      created_at: di.created_at
    }));

    return res.status(200).json({ institutions });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to retrieve institutions', error: err.message });
  }
};

