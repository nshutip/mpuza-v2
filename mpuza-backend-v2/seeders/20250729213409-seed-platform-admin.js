'use strict';

const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Fetch platform admin users from the `users` table
    const users = await queryInterface.sequelize.query(
      `SELECT id FROM users WHERE role = 'platform_admin';`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    const platformAdmins = [
      {
        id: uuidv4(),
        user_id: users[0]?.id,
        gender: 'male',
        dob: '1985-03-15',
        phone: '+250780123456',
        national_id: '1199580034567890',
        address_line: '1st Floor, ICT House',
        city: 'Kigali',
        district: 'Gasabo',
        country: 'Rwanda',
        activated: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: uuidv4(),
        user_id: users[1]?.id,
        gender: 'female',
        dob: '1990-06-22',
        phone: '+250782654321',
        national_id: '1199580039876543',
        address_line: 'KN 5 Ave',
        city: 'Huye',
        district: 'Huye',
        country: 'Rwanda',
        activated: true,
        created_at: new Date(),
        updated_at: new Date()
      }
    ];

    // Filter out null user_ids just in case
    await queryInterface.bulkInsert('platformAdmins', platformAdmins.filter(pa => pa.user_id), {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('platformAdmins', null, {});
  }
};
