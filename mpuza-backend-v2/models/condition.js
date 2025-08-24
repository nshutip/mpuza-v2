'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Condition extends Model {
    static associate(models) {
      Condition.belongsToMany(models.Symptom, {
        through: models.SymptomCondition,
        foreignKey: 'condition_id',
        otherKey: 'symptom_id'
      });

      Condition.belongsTo(models.Specialty, {
        foreignKey: 'specialty_id',
        as: 'specialty'
      });
      Condition.hasMany(models.SymptomCondition, {
        foreignKey: 'condition_id',
        as: 'symptomConditions'
      });
    }
  }

  Condition.init({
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
    modelName: 'Condition',
    tableName: 'conditions',
    timestamps: true,
    underscored: true
  });

  return Condition;
};
