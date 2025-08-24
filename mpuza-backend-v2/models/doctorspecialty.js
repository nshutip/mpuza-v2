'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class DoctorSpecialty extends Model {
    static associate(models) {
      DoctorSpecialty.belongsTo(models.Doctor, { foreignKey: 'doctor_id', as: 'doctor' });
      DoctorSpecialty.belongsTo(models.Specialty, { foreignKey: 'specialty_id', as: 'specialty' });
    }
  }

  DoctorSpecialty.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    doctor_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    specialty_id: {
      type: DataTypes.UUID,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'DoctorSpecialty',
    tableName: 'doctorSpecialties',
    timestamps: true,
    underscored: true
  });

  return DoctorSpecialty;
};
