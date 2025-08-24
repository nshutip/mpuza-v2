const { SymptomCondition, Symptom, Condition } = require('../models');

// Create association between symptom and condition
exports.linkSymptomToCondition = async (req, res) => {
  try {
    const { symptomId, conditionId, weight } = req.body;

    const existing = await SymptomCondition.findOne({ where: { symptomId, conditionId } });
    if (existing) {
      return res.status(409).json({ error: 'Association already exists' });
    }

    const link = await SymptomCondition.create({ symptomId, conditionId, weight });
    res.status(201).json(link);
  } catch (error) {
    res.status(500).json({ error: 'Failed to link symptom to condition' });
  }
};

// Get all symptom-condition associations
exports.getAllLinks = async (req, res) => {
  try {
    const links = await SymptomCondition.findAll({
      include: [
        { model: Symptom, attributes: ['id', 'name'] },
        { model: Condition, attributes: ['id', 'name'] }
      ]
    });
    res.status(200).json(links);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch links' });
  }
};

// Delete a specific association
exports.deleteLink = async (req, res) => {
  try {
    const { symptomId, conditionId } = req.params;
    const deleted = await SymptomCondition.destroy({ where: { symptomId, conditionId } });
    if (!deleted) return res.status(404).json({ error: 'Association not found' });
    res.status(200).json({ message: 'Link deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete link' });
  }
};
