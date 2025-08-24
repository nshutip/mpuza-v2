'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('institutions', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
        primaryKey: true
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      type: {
        type: Sequelize.ENUM('hospital', 'clinic', 'lab', 'pharmacy', 'telemedicine'),
        allowNull: false
      },
      phone: Sequelize.STRING,
      email: {
        type: Sequelize.STRING
      },
      website: Sequelize.STRING,
      logo_url: Sequelize.STRING,
      description: Sequelize.TEXT,
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      address_line: Sequelize.STRING,
      city: Sequelize.STRING,
      district: Sequelize.STRING,
      country: {
        type: Sequelize.STRING,
        defaultValue: 'Rwanda'
      },
      latitude: {
        type: Sequelize.DECIMAL(10, 8),
        allowNull: false,
        defaultValue: 0.0
      },
      longitude: {
        type: Sequelize.DECIMAL(11, 8),
        allowNull: false,
        defaultValue: 0.0
      },
      operating_hours: {
        type: Sequelize.JSON,
        allowNull: true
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
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('institutions');
  }
};
