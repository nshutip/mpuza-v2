'use strict';

const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {

    const institutions = [
      {
        id: uuidv4(),
        name: 'Self Diagnosis System',
        type:"telemedicine",
        description: 'Virtual institution for system-based diagnoses.',
        address_line: 'Virtual',
        latitude: 0.0,
        longitude: 0.0,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: uuidv4(),
        name: 'Kigali Central Hospital',
        type: 'hospital',
        phone: '+250788123456',
        email: 'info@kch.rw',
        website: 'https://kch.rw',
        logo_url: 'https://example.com/kch-logo.png',
        description: 'A leading public hospital providing a full range of healthcare services.',
        is_active: true,
        address_line: 'KN 3 Ave, Nyarugenge',
        city: 'Kigali',
        district: 'Nyarugenge',
        country: 'Rwanda',
        latitude: -1.94389,
        longitude: 30.05945,
        operating_hours: JSON.stringify({
          monday: '08:00-17:00',
          tuesday: '08:00-17:00',
          wednesday: '08:00-17:00',
          thursday: '08:00-17:00',
          friday: '08:00-17:00',
          saturday: '08:00-13:00',
          sunday: 'closed'
        }),
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: uuidv4(),
        name: 'Huye Family Clinic',
        type: 'clinic',
        phone: '+250784567890',
        email: 'contact@hfc.rw',
        website: 'https://hfc.rw',
        logo_url: 'https://example.com/hfc-logo.png',
        description: 'Private clinic specializing in outpatient and diagnostic services.',
        is_active: true,
        address_line: 'NR 15, Huye',
        city: 'Huye',
        district: 'Huye',
        country: 'Rwanda',
        latitude: -2.60500,
        longitude: 29.74000,
        operating_hours: JSON.stringify({
          monday: '07:30-18:00',
          tuesday: '07:30-18:00',
          wednesday: '07:30-18:00',
          thursday: '07:30-18:00',
          friday: '07:30-18:00',
          saturday: '08:00-12:00',
          sunday: 'closed'
        }),
        created_at: new Date(),
        updated_at: new Date()
      }
      
    ];

    await queryInterface.bulkInsert('institutions', institutions, {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('institutions', null, {});
  }
};
