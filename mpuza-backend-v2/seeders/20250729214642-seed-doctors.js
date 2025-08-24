'use strict';

const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Fetch users with role 'doctor'
    const users = await queryInterface.sequelize.query(
      `SELECT id, first_name FROM users WHERE role = 'doctor';`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    const selfDiagnosisDoctor = users.find(u => u.first_name?.toLowerCase() === 'self-diagnosis');
    if (!selfDiagnosisDoctor) throw new Error('Self-Diagnosis doctor not found');

    const now = new Date();
    const doctors = [];


    doctors.push({
      id: uuidv4(),
      user_id: selfDiagnosisDoctor.id,
      bio: 'Virtual doctor for system-based diagnoses.',
      license_number: 'Non-Licensed',
      gender:'other',
      dob: now,
      address_line: 'Virtual'
    })



    for (let i = 0; i < Math.min(users.length, 10); i++) {
      const user = users[i];

      doctors.push({
        id: uuidv4(),
        user_id: user.id,
        bio: i % 2 === 0
          ? 'Passionate general practitioner dedicated to holistic patient care.'
          : 'Experienced specialist focused on evidence-based medicine and community outreach.',
        license_number: `DOC-${10000 + i}`,
        gender: i % 3 === 0 ? 'male' : i % 3 === 1 ? 'female' : 'other',
        dob: `198${i}-06-15`,
        phone: `+25078${Math.floor(1000000 + Math.random() * 8999999)}`,
        national_id: `1${Math.floor(100000000000 + Math.random() * 899999999999)}`,
        address_line: `Plot ${i + 1}, Doctor's Street`,
        city: i % 2 === 0 ? 'Kigali' : 'Huye',
        district: i % 3 === 0 ? 'Gasabo' : i % 3 === 1 ? 'Kicukiro' : 'Nyarugenge',
        country: 'Rwanda'
      });
    }

    return queryInterface.bulkInsert('doctors', doctors, {});
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete('doctors', null, {});
  }
};
