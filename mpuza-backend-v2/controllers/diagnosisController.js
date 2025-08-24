const {
    SymptomCondition,
    Condition,
    Specialty,
    DiagnosisHistory,
    MedicalRecord,
    User,
    Doctor,
    Institution,
    DoctorInstitution,
    DoctorSpecialty,
    Service,
    InstitutionService,
    sequelize,
} = require('../models');

const { v4: uuidv4 } = require('uuid');

const { Op } = require('sequelize');
  


exports.diagnose = async (req, res) => {
    const patientId = req.patientDetails.patient_id;
    const { symptoms, location } = req.body; // location: { lat, lng } optionally passed
  
    if (!Array.isArray(symptoms) || symptoms.length === 0) {
      return res.status(400).json({ error: 'Symptom list is required.' });
    }
  
    try {
      // 1. Fetch related conditions via symptoms
      const symptomConditions = await SymptomCondition.findAll({
        where: { 
            symptom_id :  {
                [Op.in]: symptoms,
            },
         },
        include: [
          {
            model: Condition,
            as: 'condition',
            include: {
                model: Specialty, 
                as : 'specialty'
            },
          },
        ],
      });
  
      if (symptomConditions.length === 0) {
        return res.status(404).json({ error: 'No matching conditions found.' });
      }
  
      // 2. Aggregate condition scores
      const conditionScores = {};
      symptomConditions.forEach((sc) => {
        const conditionId = sc.condition_id;
        const weight = sc.weight || 1;
  
        if (!conditionScores[conditionId]) {
          conditionScores[conditionId] = { condition: sc.condition.dataValues, score: 0 };
        }
        conditionScores[conditionId].score += weight;
      });
  
      const totalScore = Object.values(conditionScores).reduce((sum, c) => sum + c.score, 0);

      // 3. Sort and format top conditions
      const topConditions = Object.values(conditionScores)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((entry) => ({
          id: entry.conditionId,
          name: entry.condition.name,
          description: entry.condition.description,
          specialty_id: entry.condition.specialty_id,
          score: entry.score,
          score_percent: Math.round((entry.score / totalScore) * 100),
        }));
  
      const allSuggestedDoctors = [];
      const allSuggestedInstitutions = new Set();
  
      // 4. For each condition → find matching doctors
      for (const cond of topConditions) {

        const doctors = await DoctorSpecialty.findAll({
            where: { specialty_id: cond.specialty_id },
            include: [
              {
                model: Doctor,
                as: 'doctor',
                include: [
                    {
                    model: Institution,
                    as: 'institutions',
                    where: { is_active: true },
                    attributes: { include: ['id', 'name', 'type', 'address_line', 'latitude', 'longitude', ] }
                },
                {
                    model: User,
                    as: 'user',
                    attributes: { include: ['id', 'first_name', 'last_name', ] }
                }],
              },
            ],
        });
  
        doctors.forEach((doc) => {
          allSuggestedDoctors.push({
            id: doc.dataValues.doctor.id,
            name: 'Dr. ' + doc.dataValues.doctor.user?.first_name + ' ' + doc.dataValues.doctor.user?.last_name,
            // specialties: doc.DoctorSpecialties.map((ds) => ds.specialty_id),
            institutions: doc.dataValues.doctor.institutions?.map((di) => ({
              id: di.id,
              name: di.name,
              location: {
                latitude: di.latitude,
                longitude: di.longitude,
              },
            })),
          });
  
          doc.dataValues.doctor.institutions.forEach((di) => {
            if (di) {
              allSuggestedInstitutions.add(
                JSON.stringify({
                  id: di.id,
                  name: di.name,
                  latitude: di.dilatitude,
                  longitude: di.dilongitude,
                })
              );
            }
          });
        });
      }
  
      const institutionSuggestions = Array.from(allSuggestedInstitutions).map((i) => JSON.parse(i));
  
      // 5. Fetch system virtual entities
      const [virtualDoctor, virtualInstitution, selfDiagnosisService] = await Promise.all([
        Doctor.findOne({ where: { address_line: 'Virtual' } }),
        Institution.findOne({ where: { address_line: 'Virtual' } }),
        Service.findOne({ 
            where: { name: 'self-diagnosis' },
            attributes: ['id', 'name', 'description', 'specialty_id']
        }),
      ]);
  
      if (!virtualDoctor || !virtualInstitution || !selfDiagnosisService) {
        return res.status(500).json({ error: 'System virtual entities are not properly configured.' });
      }
  
      const primaryCondition = topConditions[0];
  
      // 6. Save DiagnosisHistory
      const history = await DiagnosisHistory.create({
        patient_id: patientId,
        symptoms,
        results: JSON.stringify(topConditions),
        created_at: new Date(),
        updated_at: new Date(),
      });
  
      // 7. Save MedicalRecord
      await MedicalRecord.create({
        patient_id: patientId,
        doctor_id: virtualDoctor.id,
        institution_id: virtualInstitution.id,
        service_id: selfDiagnosisService.id,
        diagnosis: primaryCondition.name,
        notes: JSON.stringify({
          suggestions: {
            doctors: allSuggestedDoctors,
            institutions: institutionSuggestions,
          },
        }),
        created_at: new Date(),
        updated_at: new Date(),
      });
  
      // 8. Return everything
      return res.status(200).json({
        diagnosis: topConditions,
        message: "",
        suggested_doctors: allSuggestedDoctors,
        suggested_institutions: institutionSuggestions,
        service_used: {
          name: selfDiagnosisService.name,
          cost: selfDiagnosisService.cost || 0,
        },
        saved: {
          diagnosis_history_id: history.id,
        },
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Diagnosis failed. Please try again.' });
    }
};
  