'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('specialties', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
        primaryKey: true
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    // Add a unique index on LOWER(name) to enforce case-insensitive uniqueness
    await queryInterface.addIndex('specialties', [Sequelize.literal('LOWER(name)')], {
      unique: true,
      name: 'specialties_name_lower_unique'
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeIndex('specialties', 'specialties_name_lower_unique');
    await queryInterface.dropTable('specialties');
  }
};
