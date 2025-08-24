'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class InstitutionService extends Model {
    static associate(models) {
      InstitutionService.belongsTo(models.Institution, {
        foreignKey: 'institution_id',
        as: 'institution'
      });

      InstitutionService.belongsTo(models.Service, {
        foreignKey: 'service_id',
        as: 'service'
      });
    }
  }

  InstitutionService.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    institution_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    service_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'InstitutionService',
    tableName: 'institutionServices',
    timestamps: true,
    underscored: true
  });

  return InstitutionService;
};
