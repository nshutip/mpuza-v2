'use strict';

const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const doctors = await queryInterface.sequelize.query(
      `SELECT id FROM doctors;`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    const specialties = await queryInterface.sequelize.query(
      `SELECT id FROM specialties;`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    const now = new Date();
    const doctorSpecialties = [];

    // Assign each doctor 2 specialties
    for (let i = 0; i < doctors.length; i++) {
      const doctor = doctors[i];
      const specialty1 = specialties[i % specialties.length];
      const specialty2 = specialties[(i + 1) % specialties.length];

      doctorSpecialties.push({
        id: uuidv4(),
        doctor_id: doctor.id,
        specialty_id: specialty1.id,
        created_at: now,
        updated_at: now
      });

      doctorSpecialties.push({
        id: uuidv4(),
        doctor_id: doctor.id,
        specialty_id: specialty2.id,
        created_at: now,
        updated_at: now
      });
    }

    return queryInterface.bulkInsert('doctorSpecialties', doctorSpecialties, {});
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete('doctorSpecialties', null, {});
  }
};
