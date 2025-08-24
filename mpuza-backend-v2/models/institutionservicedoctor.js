'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class InstitutionServiceDoctor extends Model {
    static associate(models) {
      InstitutionServiceDoctor.belongsTo(models.Doctor, {
        foreignKey: 'doctor_id'
      });

      InstitutionServiceDoctor.belongsTo(models.InstitutionService, {
        foreignKey: 'institution_service_id'
      });
    }
  }

  InstitutionServiceDoctor.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    doctor_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    institution_service_id: {
      type: DataTypes.UUID,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'InstitutionServiceDoctor',
    tableName: 'institutionServiceDoctors',
    timestamps: true,
    underscored: true
  });

  return InstitutionServiceDoctor;
};
