'use strict';
const bcrypt = require('bcrypt');

const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const password = await bcrypt.hash('Password123!', 10);

    await queryInterface.bulkInsert('users', [
      // Patients
      {
        id: '11111111-1111-1111-1111-111111111111',
        first_name: 'Alice',
        last_name: 'Patient',
        email: 'alice.patient@example.com',
        phone: '0788000001',
        password_hash: password,
        role: 'patient',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: '11111111-1111-1111-1111-111111111112',
        first_name: 'Bob',
        last_name: 'Patient',
        email: 'bob.patient@example.com',
        phone: '0788000002',
        password_hash: password,
        role: 'patient',
        created_at: new Date(),
        updated_at: new Date()
      },

      // Doctors
      {
        id: '22222222-2222-2222-2222-222222222221',
        first_name: 'Clara',
        last_name: 'Doctor',
        email: 'clara.doctor@example.com',
        phone: '0788000003',
        password_hash: password,
        role: 'doctor',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: '22222222-2222-2222-2222-222222222222',
        first_name: 'David',
        last_name: 'Doctor',
        email: 'david.doctor@example.com',
        phone: '0788000004',
        password_hash: password,
        role: 'doctor',
        created_at: new Date(),
        updated_at: new Date()
      },

      {
        id: uuidv4(),
        first_name: 'self-diagnosis',
        last_name: 'system doctor',
        email: 'system.doctor@example.com',
        password_hash: password,
        role: 'doctor',
        created_at: new Date(),
        updated_at: new Date()
      },

      // Platform Admins
      {
        id: '33333333-3333-3333-3333-333333333331',
        first_name: 'Eva',
        last_name: 'Admin',
        email: 'eva.admin@example.com',
        phone: '0788000005',
        password_hash: password,
        role: 'platform_admin',
        created_at: new Date(),
        updated_at: new Date()
      },

      // Institution Staff
      {
        id: '44444444-4444-4444-4444-444444444441',
        first_name: 'Frank',
        last_name: 'Manager',
        email: 'frank.manager@example.com',
        phone: '0788000006',
        password_hash: password,
        role: 'institution_staff',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: '44444444-4444-4444-4444-444444444442',
        first_name: 'Grace',
        last_name: 'Admin',
        email: 'grace.admin@example.com',
        phone: '0788000007',
        password_hash: password,
        role: 'institution_staff',
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('users', null, {});
  }
};
