'use strict';

const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const doctors = await queryInterface.sequelize.query(
      `SELECT id, license_number FROM doctors LIMIT 3;`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    const institutionServices = await queryInterface.sequelize.query(
      `SELECT id, service_id FROM "institutionServices" LIMIT 6;`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    const services = await queryInterface.sequelize.query(
      `SELECT id, name FROM services;`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (doctors.length === 0 || institutionServices.length === 0) {
      console.warn('No doctors or institutionServices found for seeding institutionServiceDoctors.');
      return;
    }

    const selfDiagnosisService = services.find(s => s.name.toLowerCase() === 'self-diagnosis');
    if (!selfDiagnosisService) throw new Error('Self-Diagnosis service not found');

    const selfDiagnosisDoctor = doctors.find(d => d.license_number === 'Non-Licensed');
    if (!selfDiagnosisDoctor) throw new Error('Self-Diagnosis doctor not found');

    const selfDiagnosisInstitutionService = institutionServices.find(i => i.service_id === selfDiagnosisService.id);
    if (!selfDiagnosisInstitutionService) throw new Error('Self-Diagnosis Service - Institution not found');

    const now = new Date();
    const institutionServiceDoctors = [];

    institutionServiceDoctors.push({
      id: uuidv4(),
      doctor_id: selfDiagnosisDoctor.id,
      institution_service_id: selfDiagnosisInstitutionService.id,
      created_at: now,
      updated_at: now
    });

    // Link each doctor to 1–2 random institution services
    for (const doctor of doctors) {
      // Skip the virtual doctor
      if (doctor.id === selfDiagnosisDoctor.id) continue;

      const shuffled = institutionServices.sort(() => 0.5 - Math.random());
      const selectedServices = shuffled.slice(0, Math.floor(Math.random() * 2) + 1); // 1–2 services

      for (const service of selectedServices) {

        if (service.id === selfDiagnosisService.id) continue;

        institutionServiceDoctors.push({
          id: uuidv4(),
          doctor_id: doctor.id,
          institution_service_id: service.id,
          created_at: now,
          updated_at: now
        });
      }
    }

    await queryInterface.bulkInsert('institutionServiceDoctors', institutionServiceDoctors, {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('institutionServiceDoctors', null, {});
  }
};
