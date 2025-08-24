'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class InstitutionStaff extends Model {
    static associate(models) {
      InstitutionStaff.belongsTo(models.User, {
        foreignKey: 'user_id',
        as: 'user',
        onDelete: 'CASCADE'
      });
      InstitutionStaff.belongsTo(models.Institution, {
        foreignKey: 'institution_id',
        as: 'institution',
        onDelete: 'CASCADE'
      });
    }
  }

  InstitutionStaff.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    institution_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM('institution_admin', 'institution_manager'),
      allowNull: false
    },
    full_name: {
      type: DataTypes.VIRTUAL,
      get() {
        const user = this.get('user');
        return user ? `${user.first_name} ${user.last_name}` : null;
      }
    },
    gender: {
      type: DataTypes.ENUM('male', 'female', 'other'),
      allowNull: true
    },
    dob: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true
    },
    national_id: {
      type: DataTypes.STRING,
      unique: true
    },
    address_line: {
      type: DataTypes.STRING
    },
    city: {
      type: DataTypes.STRING
    },
    district: {
      type: DataTypes.STRING
    },
    country: {
      type: DataTypes.STRING,
      // defaultValue: 'Rwanda'
    },
    activated: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    }
  }, {
    sequelize,
    modelName: 'InstitutionStaff',
    tableName: 'institutionStaff',
    timestamps: true,
    underscored: true
  });

  return InstitutionStaff;
};
