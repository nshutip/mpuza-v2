'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Appointment extends Model {
    static associate(models) {
      Appointment.belongsTo(models.Patient, { foreignKey: 'patient_id' });
      Appointment.belongsTo(models.Doctor, { foreignKey: 'doctor_id' });
      Appointment.belongsTo(models.Institution, { foreignKey: 'institution_id' });

      // Optional future enhancements:
      // Appointment.hasMany(models.AppointmentChangeLog, { foreignKey: 'appointment_id' });
    }
  }

  Appointment.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    appointment_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    appointment_time: {
      type: DataTypes.TIME,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('pending', 'confirmed', 'completed', 'cancelled', 'reschedule_requested'),
      defaultValue: 'pending'
    },
    purpose: {
      type: DataTypes.TEXT
    },
    notes: {
      type: DataTypes.TEXT
    },
    rescheduled_from_id: {
      // Track original appointment in case of reschedule
      type: DataTypes.UUID,
      allowNull: true
    },
    patient_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    doctor_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    institution_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    confirmed_by: {
      // Can be 'doctor' or 'institution_admin', useful for logic
      type: DataTypes.ENUM('doctor', 'institution_admin', null),
      allowNull: true
    },
    confirmation_time: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Appointment',
    tableName: 'appointments',
    timestamps: true,
    underscored: true
  });

  return Appointment;
};
