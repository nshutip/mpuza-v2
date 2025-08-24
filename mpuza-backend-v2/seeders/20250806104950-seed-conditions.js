const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface) => {
    const [specialties] = await queryInterface.sequelize.query(
      `SELECT id FROM specialties WHERE LOWER(name) = 'general medicine' LIMIT 1;`
    );

    const generalMedicineId = specialties[0]?.id;
    if (!generalMedicineId) throw new Error("General Medicine specialty not found");

    return queryInterface.bulkInsert('conditions', [
      {
        id: uuidv4(),
        name: 'Common Cold',
        description: 'A viral infection of your nose and throat.',
        specialty_id: generalMedicineId,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: uuidv4(),
        name: 'Malaria',
        description: 'A disease caused by a plasmodium parasite, transmitted by the bite of infected mosquitoes.',
        specialty_id: generalMedicineId,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: uuidv4(),
        name: 'Gastroenteritis',
        description: 'Inflammation of the stomach and intestines, typically from a viral or bacterial infection.',
        specialty_id: generalMedicineId,
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('conditions', null, {});
  }
};
