const { Symptom } = require('../models');

// Create a new symptom
exports.createSymptom = async (req, res) => {
  try {
    const { name, description } = req.body;
    const newSymptom = await Symptom.create({ name, description });
    res.status(201).json(newSymptom);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create symptom' });
  }
};

// Get all symptoms (accessible to all users)
exports.getAllSymptoms = async (req, res) => {
  try {
    const symptoms = await Symptom.findAll({
        attributes: ['id', 'name', 'description']
    });
    res.status(200).json(symptoms);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch symptoms' });
  }
};

// Get a single symptom by ID
exports.getSymptomById = async (req, res) => {
  try {
    const symptom = await Symptom.findByPk(req.params.id);
    if (!symptom) return res.status(404).json({ error: 'Symptom not found' });
    res.status(200).json(symptom);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch symptom' });
  }
};

// Update a symptom
exports.updateSymptom = async (req, res) => {
  try {
    const { name, description } = req.body;
    const [updated] = await Symptom.update(
      { name, description },
      { where: { id: req.params.id } }
    );
    if (!updated) return res.status(404).json({ error: 'Symptom not found' });
    res.status(200).json({ message: 'Symptom updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update symptom' });
  }
};

// Delete a symptom
exports.deleteSymptom = async (req, res) => {
  try {
    const deleted = await Symptom.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ error: 'Symptom not found' });
    res.status(200).json({ message: 'Symptom deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete symptom' });
  }
};
