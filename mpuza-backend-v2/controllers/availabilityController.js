const { Availability } = require('../models');
const { Op } = require('sequelize');

// 🔁 Helper: Check for time conflicts
const hasConflict = async ({ doctorId, institutionId, dayOfWeek, startTime, endTime, excludeId = null }) => {
  const conflict = await Availability.findOne({
    where: {
      doctorId,
      institutionId,
      dayOfWeek,
      ...(excludeId && { id: { [Op.ne]: excludeId } }),
      [Op.or]: [
        {
          startTime: { [Op.between]: [startTime, endTime] },
        },
        {
          endTime: { [Op.between]: [startTime, endTime] },
        },
        {
          [Op.and]: [
            { startTime: { [Op.lte]: startTime } },
            { endTime: { [Op.gte]: endTime } },
          ],
        },
      ],
    },
  });

  return !!conflict;
};

// 📌 1. Set availability (bulk replace)
exports.setAvailability = async (req, res) => {
  const institutionId = req.staffDetails.institution_id;
  const { doctorId, schedule } = req.body;

  try {
    // Validate: All slots must be conflict-free
    for (const slot of schedule) {
      const conflict = await hasConflict({
        doctorId,
        institutionId,
        dayOfWeek: slot.dayOfWeek,
        startTime: slot.startTime,
        endTime: slot.endTime,
      });

      if (conflict) {
        return res.status(409).json({ message: `Conflict detected for ${slot.dayOfWeek} from ${slot.startTime} to ${slot.endTime}` });
      }
    }

    // Replace old availability
    await Availability.destroy({ where: { doctorId, institutionId } });

    const entries = schedule.map(slot => ({
      doctorId,
      institutionId,
      dayOfWeek: slot.dayOfWeek,
      startTime: slot.startTime,
      endTime: slot.endTime,
      isRecurring: slot.isRecurring ?? true,
    }));

    await Availability.bulkCreate(entries);

    res.status(201).json({ message: 'Availability set successfully' });
  } catch (err) {
    console.error('Error setting availability:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// 📌 2. Get doctor's availability
exports.getDoctorAvailability = async (req, res) => {
  const { doctorId } = req.params;

  try {
    const availability = await Availability.findAll({
      where: { doctorId },
    });
    res.status(200).json({ availability });
  } catch (err) {
    console.error('Error fetching availability:', err);
    res.status(500).json({ message: 'Failed to fetch availability' });
  }
};


exports.getAllInstitutionDoctorsAvailabilities = async (req, res) => {
    const { institutionId } = req.params;
  
    try {
      const availability = await Availability.findAll({
        where: { institutionId },
      });
      res.status(200).json({ availability });
    } catch (err) {
      console.error('Error fetching availability:', err);
      res.status(500).json({ message: 'Failed to fetch availability' });
    }
};

// 📌 3. Update a specific slot (with conflict check)
exports.updateAvailabilitySlot = async (req, res) => {
  const { slotId } = req.params;
  const updates = req.body;

  try {
    const slot = await Availability.findByPk(slotId);
    if (!slot) return res.status(404).json({ message: 'Slot not found' });

    // Validate conflict only if key fields change
    if (updates.startTime || updates.endTime || updates.dayOfWeek || updates.institutionId) {
      const conflict = await hasConflict({
        doctorId: updates.doctorId || slot.doctorId,
        institutionId: slot.institutionId,
        dayOfWeek: updates.dayOfWeek || slot.dayOfWeek,
        startTime: updates.startTime || slot.startTime,
        endTime: updates.endTime || slot.endTime,
        excludeId: slot.id,
      });

      if (conflict) {
        return res.status(409).json({ message: 'Conflict with another slot' });
      }
    }

    await slot.update(updates);
    res.status(200).json({ message: 'Slot updated', slot });
  } catch (err) {
    console.error('Error updating slot:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// 📌 4. Delete slot
exports.deleteAvailabilitySlot = async (req, res) => {
  const { slotId } = req.params;

  try {
    const slot = await Availability.findByPk(slotId);
    if (!slot) return res.status(404).json({ message: 'Slot not found' });

    await slot.destroy();
    res.status(204).send();
  } catch (err) {
    console.error('Error deleting slot:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// 📌 3. Get availability of a specific doctor at a specific institution
exports.getDoctorAvailabilityAtInstitution = async (req, res) => {
  const { doctorId, institutionId } = req.params;

  try {
    const availability = await Availability.findAll({
      where: {
        doctorId: doctorId,
        institutionId: institutionId
      }
    });

    res.status(200).json({ availability });
  } catch (err) {
    console.error('Error fetching availability:', err);
    res.status(500).json({ message: 'Failed to fetch availability' });
  }
};

