'use strict';

const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Fetch seeded doctors
    const doctors = await queryInterface.sequelize.query(
      `SELECT id FROM doctors ORDER BY updated_at ASC LIMIT 5;`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    // Fetch seeded institutions
    const institutions = await queryInterface.sequelize.query(
      `SELECT id FROM institutions ORDER BY created_at ASC LIMIT 3;`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    const now = new Date();

    const availabilities = [];

    // Loop through some doctors and assign availability in different institutions
    doctors.forEach((doctor, index) => {
      const institutionA = institutions[index % institutions.length];
      const institutionB = institutions[(index + 1) % institutions.length];

      availabilities.push(
        {
          id: uuidv4(),
          doctor_id: doctor.id,
          institution_id: institutionA.id,
          day_of_week: 'Monday',
          start_time: '08:00:00',
          end_time: '12:00:00',
          is_recurring: true
        },
        {
          id: uuidv4(),
          doctor_id: doctor.id,
          institution_id: institutionB.id,
          day_of_week: 'Wednesday',
          start_time: '14:00:00',
          end_time: '18:00:00',
          is_recurring: false
        }
      );
    });

    return queryInterface.bulkInsert('availabilities', availabilities, {});
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete('availabilities', null, {});
  }
};
