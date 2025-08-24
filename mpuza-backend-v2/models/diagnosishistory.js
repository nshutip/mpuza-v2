'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class DiagnosisHistory extends Model {
    static associate(models) {
      DiagnosisHistory.belongsTo(models.Patient, { foreignKey: 'patient_id' });
    }
  }
  DiagnosisHistory.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    patient_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    symptoms: {
      type: DataTypes.JSON,
      allowNull: false
    },
    results: {
      type: DataTypes.JSON,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'DiagnosisHistory',
    tableName: 'diagnosisHistories',
    timestamps: true,
    underscored: true
  });
  return DiagnosisHistory;
};
