'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Availability extends Model {
    static associate(models) {
      Availability.belongsTo(models.Doctor, {
        foreignKey: 'doctorId',
        as: 'doctor',
        onDelete: 'CASCADE',
      });

      Availability.belongsTo(models.Institution, {
        foreignKey: 'institutionId',
        as: 'institution',
        onDelete: 'CASCADE',
      });
    }
  }

  Availability.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    doctorId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    institutionId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    dayOfWeek: {
      type: DataTypes.ENUM(
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday'
      ),
      allowNull: false,
    },
    startTime: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    endTime: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    isRecurring: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    }
  }, {
    sequelize,
    modelName: 'Availability',
    tableName: 'availabilities',
    timestamps: true,
    underscored: true
  });

  return Availability;
};
