const jwt = require('jsonwebtoken');
const { InstitutionStaff, DoctorInstitution, Patient } = require('../models');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

// ✅ Authenticates any logged-in user
const authenticate = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ message: 'Authorization header missing' });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Token missing' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // decoded should include user.id and user.role
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// ✅ Role-based access control
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    const userRole = req.user?.role;
    if (!userRole || !allowedRoles.includes(userRole)) {
      return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
    }
    next();
  };
};

const verifyInstitutionStaff = (allowedRoles = []) => {
    return async (req, res, next) => {
      try {
        const { user } = req;
        // const { institution_id } = req.params;

        if ( user.role == 'platform_admin') {
            next();
        }
  
        if (!user || user.role !== 'institution_staff') {
          return res.status(403).json({ message: 'Unauthorized: Not institution staff' });
        }
  
        const staff = await InstitutionStaff.findOne({
          where: {
            user_id: user.userId,
            // institution_id,
            role: allowedRoles,
            activated: true
          }
        });
  
        const staffDetails = { 
          user_id: staff.user_id, 
          institution_id: staff.institution_id
        }
    
        req.staffDetails = staffDetails; // Optional: you can use this in controllers
        next();
      } catch (err) {
        console.error('verifyInstitutionRole error:', err);
        return res.status(500).json({ message: 'Internal server error' });
      }
    };
};
  

// ✅ Verifies if the logged-in institution_admin belongs to the institution in request
const verifyInstitutionAdmin = async (req, res, next) => {
  try {
    const { user } = req;
    // const { institution_id } = req.params;

    if ( user.role == 'platform_admin') {
        next();
    }

    if (!user || user.role !== 'institution_staff') {
      return res.status(403).json({ message: 'Unauthorized: Not institution staff' });
    }

    const staff = await InstitutionStaff.findOne({
      where: {
        user_id: user.userId,
        // institution_id,
        role: 'institution_admin',
        activated: true
      }
    });

    if (!staff) {
      return res.status(403).json({
        message: 'Access denied: You are not an admin of this institution'
      });
    }

    const staffDetails = { 
      user_id: staff.user_id, 
      institution_id: staff.institution_id
    }

    console.log(staffDetails)

    req.staffDetails = staffDetails; // Optional: you can use this in controllers
    next();
  } catch (err) {
    console.error('verifyInstitutionAdmin error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// ✅ Verifies if the logged-in institution_manager belongs to the institution in request
const verifyInstitutionManager = async (req, res, next) => {
    try {
      const { user } = req;
      // const { institution_id } = req.params;

      if ( user.role == 'platform_admin') {
         next();
        }
  
      if (!user || user.role !== 'institution_staff') {
        return res.status(403).json({ message: 'Unauthorized: Not institution staff' });
      }
  
      const staff = await InstitutionStaff.findOne({
        where: {
          user_id: user.userId,
          // institution_id,
          role: 'institution_manager',
          activated: true
        }
      });
  
      if (!staff) {
        return res.status(403).json({
          message: 'Access denied: You are not a manager of this institution'
        });
      }
  
      const staffDetails = { 
        user_id: staff.user_id, 
        institution_id: staff.institution_id
      }
  
      req.staffDetails = staffDetails; // Optional: you can use this in controllers
      next();
    } catch (err) {
      console.error('verifyInstitutionManager error:', err);
      return res.status(500).json({ message: 'Internal server error' });
    }
};

const verifyDoctor = async (req, res, next) => {
  try {
    const { user } = req;

    if (!user || user.role !== 'doctor') {
      return res.status(403).json({ message: 'Unauthorized: Not a doctor' });
    }

    const doctorInstitution = await DoctorInstitution.findOne({
      where: {
        user_id: user.userId,
        activated: true
      }
    });

    if (!doctorInstitution) {
      return res.status(403).json({
        message: 'Access denied: You are not linked to any institution or not activated'
      });
    }

    req.doctorDetails = {
      user_id: doctorInstitution.user_id,
      doctor_id: doctorInstitution.doctor_id
    };

    next();
  } catch (err) {
    console.error('verifyDoctor error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const verifyPatient = async (req, res, next) => {
  try {
    const { user } = req;

    if (!user || user.role !== 'patient') {
      return res.status(403).json({ message: 'Unauthorized: Not a patient' });
    }

    const patient = await Patient.findOne({
      where: {
        user_id: user.userId
      }
    });

    if (!patient) {
      return res.status(403).json({
        message: 'Access denied: You are not a patient'
      });
    }

    req.patientDetails = {
      user_id: patient.user_id,
      patient_id: patient.id
    };

    next();
  } catch (err) {
    console.error('verifyPatient error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

module.exports = {
  authenticate,
  authorize,
  verifyInstitutionStaff,
  verifyInstitutionAdmin,
  verifyInstitutionManager,
  verifyDoctor,
  verifyPatient
};
  
