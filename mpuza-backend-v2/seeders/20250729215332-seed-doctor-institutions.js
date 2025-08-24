'use strict';

const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Fetch doctors and institutions
    const doctors = await queryInterface.sequelize.query(
      `SELECT id FROM doctors LIMIT 3;`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    const institutions = await queryInterface.sequelize.query(
      `SELECT id FROM institutions LIMIT 4;`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (doctors.length < 2 || institutions.length < 1) {
      console.warn('Not enough doctors or institutions to seed doctor_institutions.');
      return;
    }

    const now = new Date();

    const doctorInstitutions = [
      {
        id: uuidv4(),
        doctor_id: doctors[0].id,
        institution_id: institutions[0].id,
        activated: true,
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        doctor_id: doctors[1].id,
        institution_id: institutions[1].id,
        activated: false,
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        doctor_id: doctors[1].id,
        institution_id: institutions[2].id,
        activated: true,
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        doctor_id: doctors[2].id,
        institution_id: institutions[1].id,
        activated: true,
        created_at: now,
        updated_at: now
      }
    ];

    await queryInterface.bulkInsert('doctorInstitutions', doctorInstitutions, {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('doctorInstitutions', null, {});
  }
};
