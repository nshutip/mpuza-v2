'use strict';

const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const [patients, doctors, doctorInstitutions] = await Promise.all([
      queryInterface.sequelize.query(`SELECT id FROM patients LIMIT 2;`, { type: Sequelize.QueryTypes.SELECT }),
      queryInterface.sequelize.query(`SELECT id FROM doctors LIMIT 2;`, { type: Sequelize.QueryTypes.SELECT }),
      queryInterface.sequelize.query(`SELECT * FROM "doctorInstitutions" LIMIT 2;`, { type: Sequelize.QueryTypes.SELECT }),
    ]);

    const appointments = [];

    const now = new Date();
    const later = new Date(now);
    later.setDate(now.getDate() + 1);

    if (
      patients.length >= 2 &&
      doctors.length >= 2 &&
      doctorInstitutions.length >= 2
    ) {
      appointments.push(
        {
          id: uuidv4(),
          patient_id: patients[0].id,
          doctor_id: doctors[0].id,
          institution_id: doctorInstitutions[0].institution_id,
          appointment_date: later.toISOString().split('T')[0], // YYYY-MM-DD format
          appointment_time: '09:00:00', // HH:MM:SS format
          status: 'pending',
          notes: 'Initial consultation regarding chest pain.',
          created_at: now,
          updated_at: now
        },
        {
          id: uuidv4(),
          patient_id: patients[1].id,
          doctor_id: doctors[1].id,
          institution_id: doctorInstitutions[1].institution_id,
          appointment_date: later.toISOString().split('T')[0], // YYYY-MM-DD format
          appointment_time: '14:00:00', // HH:MM:SS format
          status: 'confirmed',
          notes: 'Follow-up appointment for hypertension treatment.',
          created_at: now,
          updated_at: now
        }
      );
    }

    await queryInterface.bulkInsert('appointments', appointments, {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('appointments', null, {});
  }
};
