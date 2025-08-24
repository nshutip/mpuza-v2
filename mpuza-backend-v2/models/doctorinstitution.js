'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class DoctorInstitution extends Model {
    static associate(models) {
      DoctorInstitution.belongsTo(models.Doctor, {
        foreignKey: 'doctor_id',
        as: 'doctor',
        onDelete: 'CASCADE'
      });
      DoctorInstitution.belongsTo(models.Institution, {
        foreignKey: 'institution_id',
        as: 'institution',
        onDelete: 'CASCADE'
      });
    }
  }

  DoctorInstitution.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    doctor_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    institution_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    activated: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    }
  }, {
    sequelize,
    modelName: 'DoctorInstitution',
    tableName: 'doctorInstitutions',
    timestamps: true,
    underscored: true
  });

  return DoctorInstitution;
};
