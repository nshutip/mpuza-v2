'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('patients', [
      {
        id: '55555555-5555-5555-5555-555555555551',
        user_id: '11111111-1111-1111-1111-111111111111', // Alice
        gender: 'female',
        dob: '1990-05-15',
        phone: '0788000001',
        national_id: '1199000011111111',
        address_line: 'KG 123 St',
        city: 'Kigali',
        district: 'Gasabo',
        country: 'Rwanda',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: '55555555-5555-5555-5555-555555555552',
        user_id: '11111111-1111-1111-1111-111111111112', // Bob
        gender: 'male',
        dob: '1985-09-23',
        phone: '0788000002',
        national_id: '1199000022222222',
        address_line: 'KN 456 Ave',
        city: 'Kigali',
        district: 'Kicukiro',
        country: 'Rwanda',
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('patients', null, {});
  }
};
