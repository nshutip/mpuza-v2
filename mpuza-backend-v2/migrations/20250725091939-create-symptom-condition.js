'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('symptomConditions', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('uuid_generate_v4()')
      },
      symptom_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'symptoms', key: 'id' },
        onDelete: 'CASCADE'
      },
      condition_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'conditions', key: 'id' },
        onDelete: 'CASCADE'
      },
      weight: {
        type: Sequelize.FLOAT,
        allowNull: false,
        defaultValue: 1.0
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      },
      updated_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      }
    });

    await queryInterface.addConstraint('symptomConditions', {
      fields: ['symptom_id', 'condition_id'],
      type: 'unique',
      name: 'unique_symptom_condition'
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('symptomConditions');
  }
};
