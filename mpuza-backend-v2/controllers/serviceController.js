const { Service } = require('../models');
const { Op } = require('sequelize');

// Get all services (public route)
exports.getAllServices = async (req, res) => {
  try {
    const services = await Service.findAll();
    res.status(200).json({ services });
  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({ message: 'Failed to fetch services' });
  }
};

// Create a new service (platform admin only)
exports.createService = async (req, res) => {
  const { name, description, specialty_id } = req.body;

  try {
    // Check for duplicate name (case-insensitive)
    const existing = await Service.findOne({
      where: {
        name: { [Op.iLike]: name.trim() }
      }
    });

    if (existing) {
      return res.status(400).json({ message: 'Service with this name already exists' });
    }

    const service = await Service.create({
      name: name.trim(),
      description,
      specialty_id: specialty_id || null
    });

    res.status(201).json({ message: 'Service created successfully', service });
  } catch (error) {
    console.error('Error creating service:', error);
    res.status(500).json({ message: 'Failed to create service' });
  }
};

// Get a single service by ID
exports.getServiceById = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.serviceId);

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    res.status(200).json({ service });
  } catch (error) {
    console.error('Error fetching service:', error);
    res.status(500).json({ message: 'Failed to fetch service' });
  }
};

// Update a service (platform admin only)
exports.updateService = async (req, res) => {
  const { name, description, specialty_id } = req.body;

  try {
    const service = await Service.findByPk(req.params.serviceId);

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    // Check for duplicate name (case-insensitive), excluding current
    if (name && name.trim().toLowerCase() !== service.name.toLowerCase()) {
      const existing = await Service.findOne({
        where: {
          name: { [Op.iLike]: name.trim() },
          id: { [Op.ne]: service.id }
        }
      });

      if (existing) {
        return res.status(400).json({ message: 'Another service with this name already exists' });
      }
    }

    await service.update({
      name: name?.trim() || service.name,
      description: description ?? service.description,
      specialty_id: specialty_id ?? service.specialty_id
    });

    res.status(200).json({ message: 'Service updated successfully', service });
  } catch (error) {
    console.error('Error updating service:', error);
    res.status(500).json({ message: 'Failed to update service' });
  }
};

// Delete a service (platform admin only)
exports.deleteService = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.serviceId);

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    await service.destroy();

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting service:', error);
    res.status(500).json({ message: 'Failed to delete service' });
  }
};
