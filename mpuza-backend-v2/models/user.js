'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.hasOne(models.Doctor, { foreignKey: 'user_id' });
      User.hasOne(models.Patient, { foreignKey: 'user_id' });
      User.hasMany(models.InstitutionStaff, { foreignKey: 'user_id', as: 'institution_roles' });

      User.hasMany(models.Appointment, { foreignKey: 'patient_id', as: 'AppointmentsAsPatient' });
      User.hasMany(models.Appointment, { foreignKey: 'doctor_id', as: 'AppointmentsAsDoctor' });
    }
  }

  User.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    first_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    last_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true
    },
    password_hash: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM('patient', 'doctor', 'platform_admin', 'institution_staff'),
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: true,
    underscored: true
  });

  return User;
};
