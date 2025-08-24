const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface) => {
    return queryInterface.bulkInsert('symptoms', [
      {
        id: uuidv4(),
        name: 'Fever',
        description: 'A temporary increase in average body temperature.',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: uuidv4(),
        name: 'Cough',
        description: 'A reflex action to clear your airways of mucus and irritants.',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: uuidv4(),
        name: 'Nausea',
        description: 'A feeling of sickness with an inclination to vomit.',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: uuidv4(),
        name: 'Diarrhea',
        description: 'Loose, watery stools occurring more than three times in one day.',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: uuidv4(),
        name: 'Headache',
        description: 'Pain arising from the head or upper neck of the body.',
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('symptoms', null, {});
  }
};
