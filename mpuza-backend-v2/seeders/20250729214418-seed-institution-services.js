'use strict';

const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const institutions = await queryInterface.sequelize.query(
      `SELECT id, name FROM institutions;`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    const services = await queryInterface.sequelize.query(
      `SELECT id, name FROM services;`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    const selfDiagnosisService = services.find(s => s.name.toLowerCase() === 'self-diagnosis');
    if (!selfDiagnosisService) throw new Error('Self-Diagnosis service not found');

    const virtualInstitution = institutions.find(i => i.name.toLowerCase() === 'self diagnosis system');
    if (!virtualInstitution) throw new Error('Virtual institution "Self Diagnosis System" not found');

    const institutionServices = [];

    // Add Self-Diagnosis for the virtual institution
    institutionServices.push({
      id: uuidv4(),
      institution_id: virtualInstitution.id,
      service_id: selfDiagnosisService.id,
      price: 0,
      created_at: new Date(),
      updated_at: new Date()
    });

    for (const institution of institutions) {
      // Skip the virtual institution
      if (institution.id === virtualInstitution.id) continue;

      // Randomly assign 4 to 6 services to each institution
      const shuffledServices = services.sort(() => 0.5 - Math.random());
      const selectedServices = shuffledServices.slice(0, Math.floor(Math.random() * 3) + 4);

      for (const service of selectedServices) {

        // Exclude self-diagnosis globally (already added for the virtual institution)
        if (service.id === selfDiagnosisService.id) continue;

        institutionServices.push({
          id: uuidv4(),
          institution_id: institution.id,
          service_id: service.id,
          price: (Math.random() * 200 + 20).toFixed(2), // Between 20 and 220 RWF
          created_at: new Date(),
          updated_at: new Date()
        });
      }
    }

    await queryInterface.bulkInsert('institutionServices', institutionServices, {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('institutionServices', null, {});
  }
};