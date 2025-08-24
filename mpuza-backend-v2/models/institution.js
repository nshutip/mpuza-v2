'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Institution extends Model {
    static associate(models) {
      Institution.hasMany(models.InstitutionStaff, {
        foreignKey: 'institution_id',
        as: 'admins',
        onDelete: 'CASCADE'
      });

      Institution.belongsToMany(models.Doctor, {
        through: models.DoctorInstitution,
        foreignKey: 'institution_id',
        otherKey: 'doctor_id',
        as: 'doctors'
      });

      Institution.belongsToMany(models.Service, {
        through: models.InstitutionService,
        foreignKey: 'institution_id',
        otherKey: 'service_id'
      });

      Institution.hasMany(models.Appointment, {
        foreignKey: 'institution_id',
        as: 'appointments',
        onDelete: 'SET NULL'
      });

      // Institution.belongsTo(models.PlatformAdmin, {
      //   foreignKey: 'verified_by',
      //   as: 'verifier'
      // });
    }
  }

  Institution.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    type: {
      type: DataTypes.ENUM('hospital', 'clinic', 'lab', 'pharmacy', 'telemedicine'),
      allowNull: false
    },
    phone: DataTypes.STRING,
    email: {
      type: DataTypes.STRING,
      validate: { isEmail: true }
    },
    website: {
      type: DataTypes.STRING,
      validate: { isUrl: true }
    },
    logo_url: DataTypes.STRING,
    description: DataTypes.TEXT,
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    address_line: DataTypes.STRING,
    city: DataTypes.STRING,
    district: DataTypes.STRING,
    country: {
      type: DataTypes.STRING,
      // defaultValue: 'Rwanda'
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: false,
      defaultValue: 0.0
    },
    longitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: false,
      defaultValue: 0.0
    },
    operating_hours: {
      type: DataTypes.JSON,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Institution',
    tableName: 'institutions',
    timestamps: true,
    underscored: true
  });

  return Institution;
};
