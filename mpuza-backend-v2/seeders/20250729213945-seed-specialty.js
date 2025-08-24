'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    await queryInterface.bulkInsert('specialties', [
      {
        id: 'bdcc3c40-9a6a-4db7-8b43-79c69d0db0fc',
        name: 'Cardiology',
        description: 'Heart and cardiovascular system diagnosis and treatment',
        created_at: now,
        updated_at: now
      },
      {
        id: '991e1ae5-7c34-4b4f-a726-d1fce6ec3502',
        name: 'Pediatrics',
        description: 'Medical care of infants, children, and adolescents',
        created_at: now,
        updated_at: now
      },
      {
        id: 'e4f22c7c-df5d-4874-a3d4-0b8db0aaf6a7',
        name: 'Neurology',
        description: 'Diagnosis and treatment of nervous system disorders',
        created_at: now,
        updated_at: now
      },
      {
        id: '79f0f3e4-fdf7-486c-b7a0-01c38c9a874c',
        name: 'Orthopedics',
        description: 'Treatment of musculoskeletal system conditions',
        created_at: now,
        updated_at: now
      },
      {
        id: '31cf4c4d-2070-4f17-9e89-cbc41f5e297f',
        name: 'Dermatology',
        description: 'Skin, hair, and nails care and disorders',
        created_at: now,
        updated_at: now
      },
      {
        id: '1ab64de3-b6a0-45d6-826a-0271c30b4b01',
        name: 'Gynecology',
        description: 'Women’s reproductive health',
        created_at: now,
        updated_at: now
      },
      {
        id: 'f3fd7a3f-7a30-4f86-83ef-d93c2761ef61',
        name: 'General Surgery',
        description: 'Broad surgical specialty covering various procedures',
        created_at: now,
        updated_at: now
      },
      {
        id: '3de77798-361e-41c2-9534-5c34ae7cf5e3',
        name: 'Radiology',
        description: 'Imaging techniques like X-rays, MRI, and ultrasound',
        created_at: now,
        updated_at: now
      },
      {
        id: '3be40a94-f3b5-4a3d-b82c-25b50acb7586',
        name: 'Psychiatry',
        description: 'Mental health diagnosis and treatment',
        created_at: now,
        updated_at: now
      },
      {
        id: 'fc7c940f-700f-40d4-b0e4-fc858d65d491',
        name: 'Ophthalmology',
        description: 'Eye and vision care',
        created_at: now,
        updated_at: now
      },
      {
        id: 'aec54045-9e4e-4c92-88d6-bfe2a07dbb35',
        name: 'General Medicine',
        description: 'General medical practice for a wide range of health issues.',
        created_at: now,
        updated_at: now
      }
      
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('specialties', null, {});
  }
};
