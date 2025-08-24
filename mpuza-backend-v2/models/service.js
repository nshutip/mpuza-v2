'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Service extends Model {
    static associate(models) {
      Service.belongsTo(models.Specialty, {
        foreignKey: 'specialty_id',
        as: 'specialty'
      });

      Service.belongsToMany(models.Institution, {
        through: models.InstitutionService,
        foreignKey: 'service_id',
        otherKey: 'institution_id'
      });
    }
  }

  Service.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    description: {
      type: DataTypes.TEXT
    },
    specialty_id: {
      type: DataTypes.UUID,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Service',
    tableName: 'services',
    timestamps: true,
    underscored: true
  });

  return Service;
};
