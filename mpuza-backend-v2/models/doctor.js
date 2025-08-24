'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Doctor extends Model {
    static associate(models) {
      // Belongs to User
      Doctor.belongsTo(models.User, {
        foreignKey: 'user_id',
        as: 'user'
      });

      // Many-to-many with Institution
      Doctor.belongsToMany(models.Institution, {
        through: models.DoctorInstitution,
        foreignKey: 'doctor_id',
        otherKey: 'institution_id',
        as: 'institutions'
      });

      // Many-to-many with Specialty
      Doctor.belongsToMany(models.Specialty, {
        through: models.DoctorSpecialty,
        foreignKey: 'doctor_id',
        otherKey: 'specialty_id',
        as: 'specialties'
      });

      // Has many Appointments
      Doctor.hasMany(models.Appointment, {
        foreignKey: 'doctor_id',
        as: 'appointments'
      });

      // Has many Reviews
      Doctor.hasMany(models.Review, {
        foreignKey: 'doctor_id',
        as: 'reviews'
      });
    }
  }

  Doctor.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    license_number: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    full_name: {
      type: DataTypes.VIRTUAL,
      get() {
        const user = this.get('user');
        return user ? `${user.first_name} ${user.last_name}` : null;
      }
    },
    gender: {
      type: DataTypes.ENUM('male', 'female', 'other'),
      allowNull: true
    },
    dob: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true
    },
    national_id: {
      type: DataTypes.STRING,
      unique: true
    },
    address_line: {
      type: DataTypes.STRING
    },
    city: {
      type: DataTypes.STRING
    },
    district: {
      type: DataTypes.STRING
    },
    country: {
      type: DataTypes.STRING,
      // defaultValue: 'Rwanda'
    }
  }, {
    sequelize,
    modelName: 'Doctor',
    tableName: 'doctors',
    timestamps: true,
    underscored: true,
    createdAt: false, // Disable createdAt since the column doesn't exist
    updatedAt: 'updated_at' // Use the existing updated_at column
  });

  return Doctor;
};
