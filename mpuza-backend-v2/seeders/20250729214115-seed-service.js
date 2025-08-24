'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    // Fetch specialty IDs
    const specialties = await queryInterface.sequelize.query(
      `SELECT id, name FROM specialties;`
    );

    const specialtyMap = {};
    specialties[0].forEach(s => {
      specialtyMap[s.name] = s.id;
    });

    await queryInterface.bulkInsert('services', [
      {
        id: uuidv4(),
        name: 'self-diagnosis',
        description: 'System-guided symptom assessment for preliminary diagnosis.',
        specialty_id: specialtyMap['General Medicine'] || null,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: uuidv4(),
        name: 'Heart Checkup',
        description: 'Comprehensive cardiac examination and consultation',
        specialty_id: specialtyMap['Cardiology'] || null,
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Child Wellness Visit',
        description: 'Routine pediatric check-up for children under 12',
        specialty_id: specialtyMap['Pediatrics'] || null,
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Brain & Nervous System Consultation',
        description: 'Neurological evaluation and treatment plan',
        specialty_id: specialtyMap['Neurology'] || null,
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Skin Screening',
        description: 'Evaluation and treatment of common skin conditions',
        specialty_id: specialtyMap['Dermatology'] || null,
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Gynecology Consultation',
        description: 'Women’s health consultation and preventive care',
        specialty_id: specialtyMap['Gynecology'] || null,
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Basic Radiology Imaging',
        description: 'X-rays and diagnostic imaging interpretation',
        specialty_id: specialtyMap['Radiology'] || null,
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'General Surgery Evaluation',
        description: 'Assessment for minor and major surgeries',
        specialty_id: specialtyMap['General Surgery'] || null,
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Eye Examination',
        description: 'Comprehensive eye checkup and vision screening',
        specialty_id: specialtyMap['Ophthalmology'] || null,
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'Mental Health Counseling',
        description: 'Confidential sessions with a licensed psychiatrist',
        specialty_id: specialtyMap['Psychiatry'] || null,
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        name: 'General Consultation',
        description: 'Basic health check-up and consultation under general medicine',
        specialty_id: specialtyMap['General Medicine'] || null,
        created_at: now,
        updated_at: now
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('services', null, {});
  }
};
