'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('doctorSpecialties', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
        primaryKey: true,
        allowNull: false
      },
      doctor_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'doctors',
          key: 'id'
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      },
      specialty_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'specialties',
          key: 'id'
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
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

    // Ensure a doctor cannot have the same specialty more than once
    await queryInterface.addConstraint('doctorSpecialties', {
      fields: ['doctor_id', 'specialty_id'],
      type: 'unique',
      name: 'unique_doctor_specialty'
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeConstraint('doctorSpecialties', 'unique_doctor_specialty');
    await queryInterface.dropTable('doctorSpecialties');
  }
};
