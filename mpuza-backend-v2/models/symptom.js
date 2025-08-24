'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Symptom extends Model {
    static associate(models) {
      Symptom.belongsToMany(models.Condition, {
        through: models.SymptomCondition,
        foreignKey: 'symptom_id',
        otherKey: 'condition_id'
      });
      Symptom.hasMany(models.SymptomCondition, {
        foreignKey: 'symptom_id',
        as: 'symptomConditions'
      });
    }
  }

  Symptom.init({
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
    modelName: 'Symptom',
    tableName: 'symptoms',
    timestamps: true,
    underscored: true
  });

  return Symptom;
};
