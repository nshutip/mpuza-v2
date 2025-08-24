'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class MedicalRecord extends Model {
    static associate(models) {
      MedicalRecord.belongsTo(models.Patient, { foreignKey: 'patient_id' });
      MedicalRecord.belongsTo(models.Doctor, { foreignKey: 'doctor_id' });
      MedicalRecord.belongsTo(models.Institution, { foreignKey: 'institution_id' });
      MedicalRecord.belongsTo(models.Service, { foreignKey: 'service_id' });
    }
  }

  MedicalRecord.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    patient_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    doctor_id: {
      type: DataTypes.UUID
    },
    institution_id: {
      type: DataTypes.UUID
    },
    service_id: {
      type: DataTypes.UUID
    },
    diagnosis: {
      type: DataTypes.TEXT
    },
    treatment: {
      type: DataTypes.TEXT
    },
    notes: {
      type: DataTypes.TEXT
    },
    record_date: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    sequelize,
    modelName: 'MedicalRecord',
    tableName: 'medicalRecords',
    timestamps: true,
    underscored: true
  });

  return MedicalRecord;
};
