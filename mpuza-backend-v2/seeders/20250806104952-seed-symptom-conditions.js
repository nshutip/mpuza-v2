module.exports = {
  up: async (queryInterface) => {
    const [symptoms] = await queryInterface.sequelize.query(`SELECT id, name FROM symptoms;`);
    const [conditions] = await queryInterface.sequelize.query(`SELECT id, name FROM conditions;`);

    const symptomMap = Object.fromEntries(symptoms.map(s => [s.name.toLowerCase(), s.id]));
    const conditionMap = Object.fromEntries(conditions.map(c => [c.name.toLowerCase(), c.id]));

    const entries = [
      { symptom: 'fever', condition: 'malaria', weight: 0.9 },
      { symptom: 'headache', condition: 'malaria', weight: 0.7 },
      { symptom: 'nausea', condition: 'malaria', weight: 0.5 },
      { symptom: 'diarrhea', condition: 'gastroenteritis', weight: 0.9 },
      { symptom: 'nausea', condition: 'gastroenteritis', weight: 0.7 },
      { symptom: 'fever', condition: 'common cold', weight: 0.5 },
      { symptom: 'cough', condition: 'common cold', weight: 0.9 },
      { symptom: 'headache', condition: 'common cold', weight: 0.6 }
    ];

    const rows = entries.map(entry => ({
      symptom_id: symptomMap[entry.symptom],
      condition_id: conditionMap[entry.condition],
      weight: entry.weight,
      created_at: new Date(),
      updated_at: new Date()
    }));

    return queryInterface.bulkInsert('symptomConditions', rows);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('symptomConditions', null, {});
  }
};
