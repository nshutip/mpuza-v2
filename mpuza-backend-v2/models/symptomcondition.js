'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class SymptomCondition extends Model {
    static associate(models) {
      // Belongs to Symptom
      SymptomCondition.belongsTo(models.Symptom, {
        foreignKey: 'symptom_id',
        as: 'symptom'
      });

      // Belongs to Condition
      SymptomCondition.belongsTo(models.Condition, {
        foreignKey: 'condition_id',
        as: 'condition'
      });
    }
  }

  SymptomCondition.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    symptom_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    condition_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    weight: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 1.0
    }
  }, {
    sequelize,
    modelName: 'SymptomCondition',
    tableName: 'symptomConditions',
    timestamps: true,
    underscored: true
  });

  return SymptomCondition;
};
