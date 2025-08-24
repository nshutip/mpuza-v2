const { Institution, InstitutionService, Service, Specialty } = require('../models');
const { Op } = require('sequelize');

// List all services offered by an institution
exports.getInstitutionServices = async (req, res) => {
  const { institutionId } = req.params;

  try {
    const services = await InstitutionService.findAll({
      where: { institution_id: institutionId },
      include: {
        model: Service,
        as: 'service'
      }
    });

    res.status(200).json({ services });
  } catch (error) {
    console.error('Error fetching institution services:', error);
    res.status(500).json({ message: 'Failed to fetch institution services' });
  }
};

// Add an existing global service to an institution
exports.addServiceToInstitution = async (req, res) => {
    const institution_id = req.staffDetails.institution_id;
  const { service_id, price } = req.body;

  try {
    const service = await Service.findByPk(service_id, {
      include: [
        {
          model: Institution,
          attributes: { include: ['id', 'name', 'type', 'address_line' ] }
      }]
    });

    if (!service) {
      return res.status(404).json({ message: 'Service not found in global list' });
    }

    console.log(institution_id)

    const exists = await InstitutionService.findOne({
      where: { institution_id, service_id }
    });

    if (exists) {
      return res.status(400).json({ message: 'Service already added to this institution' });
    }

    const institutionService = await InstitutionService.create({
      institution_id,
      service_id,
      price
    });

    res.status(201).json({ message: 'Service added to institution', institutionService });
  } catch (error) {
    console.error('Error adding service to institution:', error);
    res.status(500).json({ message: 'Failed to add service to institution' });
  }
};

// Add a completely new service (if it doesn't exist) and link it to the institution
exports.createAndAddServiceToInstitution = async (req, res) => {
    const institution_id = req.staffDetails.institution_id;
  const { name, description, specialty_id, price } = req.body;

  try {
    // Check if service with same name already exists (case-insensitive)
    const existingService = await Service.findOne({
      where: {
        name: { [Op.iLike]: name }
      }
    });

    if (existingService) {
      return res.status(400).json({ message: 'A service with this name already exists globally' });
    }

    // Optional: Check specialty exists
    if (specialty_id) {
      const specialty = await Specialty.findByPk(specialty_id);
      if (!specialty) {
        return res.status(400).json({ message: 'Invalid specialty_id' });
      }
    }

    // Create new global service
    const newService = await Service.create({
      name,
      description,
      specialty_id: specialty_id || null
    });

    // Link new service to institution
    const institutionService = await InstitutionService.create({
      institution_id,
      service_id: newService.id,
      price
    });

    res.status(201).json({
      message: 'New service created and added to institution',
      service: newService,
      institutionService
    });
  } catch (error) {
    console.error('Error creating service:', error);
    res.status(500).json({ message: 'Failed to create and assign service' });
  }
};

// Update institution service (e.g. price)
exports.updateInstitutionService = async (req, res) => {
  const { id } = req.params;
  const { price } = req.body;

  try {
    const institutionService = await InstitutionService.findByPk(id);

    if (!institutionService) {
      return res.status(404).json({ message: 'Institution service not found' });
    }

    await institutionService.update({ price });

    res.status(200).json({ message: 'Institution service updated', institutionService });
  } catch (error) {
    console.error('Error updating institution service:', error);
    res.status(500).json({ message: 'Failed to update institution service' });
  }
};

// Delete a service from institution
exports.deleteInstitutionService = async (req, res) => {
  const { id } = req.params;

  try {
    const institutionService = await InstitutionService.findByPk(id);

    if (!institutionService) {
      return res.status(404).json({ message: 'Institution service not found' });
    }

    await institutionService.destroy();
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting institution service:', error);
    res.status(500).json({ message: 'Failed to delete institution service' });
  }
};
