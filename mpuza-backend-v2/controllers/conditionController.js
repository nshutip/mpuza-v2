const { Condition } = require('../models');

// Create new condition
exports.createCondition = async (req, res) => {
  try {
    const { name, description } = req.body;
    const newCondition = await Condition.create({ name, description });
    res.status(201).json(newCondition);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create condition' });
  }
};

// Get all conditions (public access)
exports.getAllConditions = async (req, res) => {
  try {
    const conditions = await Condition.findAll();
    res.status(200).json(conditions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch conditions' });
  }
};

// Get a single condition (platform admin)
exports.getConditionById = async (req, res) => {
  try {
    const condition = await Condition.findByPk(req.params.id);
    if (!condition) return res.status(404).json({ error: 'Condition not found' });
    res.status(200).json(condition);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch condition' });
  }
};

// Update condition
exports.updateCondition = async (req, res) => {
  try {
    const { name, description } = req.body;
    const [updated] = await Condition.update(
      { name, description },
      { where: { id: req.params.id } }
    );
    if (!updated) return res.status(404).json({ error: 'Condition not found' });
    res.status(200).json({ message: 'Condition updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update condition' });
  }
};

// Delete condition
exports.deleteCondition = async (req, res) => {
  try {
    const deleted = await Condition.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ error: 'Condition not found' });
    res.status(200).json({ message: 'Condition deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete condition' });
  }
};
