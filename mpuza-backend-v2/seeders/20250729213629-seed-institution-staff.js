'use strict';

const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Fetch existing users and institutions
    const users = await queryInterface.sequelize.query(
      `SELECT id FROM users WHERE role = 'institution_staff';`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    // const institutions = await queryInterface.sequelize.query(
    //   `SELECT id FROM institutions;`,
    //   { type: Sequelize.QueryTypes.SELECT }
    // );

    // Exclude institution with address_line = 'Virtual' (i.e., self-diagnosis system)
    const institutions = await queryInterface.sequelize.query(
      `SELECT id FROM institutions WHERE address_line != 'Virtual';`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    const now = new Date();
    const institutionStaff = [];

    for (let i = 0; i < Math.min(users.length, 10); i++) {
      const user = users[i];
      const institution = institutions[i % institutions.length];

      institutionStaff.push({
        id: uuidv4(),
        user_id: user.id,
        institution_id: institution.id,
        role: i % 2 === 0 ? 'institution_admin' : 'institution_manager',
        gender: i % 2 === 0 ? 'female' : 'male',
        dob: `198${i}-01-01`,
        phone: `+25078${Math.floor(1000000 + Math.random() * 8999999)}`,
        national_id: `1${Math.floor(100000000000 + Math.random() * 899999999999)}`,
        address_line: `Block ${i + 1}, Health District`,
        city: 'Kigali',
        district: i % 3 === 0 ? 'Gasabo' : i % 3 === 1 ? 'Kicukiro' : 'Nyarugenge',
        country: 'Rwanda',
        activated: true,
        created_at: now,
        updated_at: now
      });
    }

    return queryInterface.bulkInsert('institutionStaff', institutionStaff, {});
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete('institutionStaff', null, {});
  }
};
