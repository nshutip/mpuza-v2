'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Specialty extends Model {
    static associate(models) {
      Specialty.belongsToMany(models.Doctor, {
        through: models.DoctorSpecialty,
        foreignKey: 'specialty_id',
        otherKey: 'doctor_id'
      });      
    }
  }

  Specialty.init({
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
    }
  }, {
    sequelize,
    modelName: 'Specialty',
    tableName: 'specialties',
    timestamps: true,
    underscored: true
  });

  return Specialty;
};
