const express = require('express');
const app = express();
require('dotenv').config();
const i18n = require('i18n');
const path = require('path');
// const languageMiddleware = require('./middleware/languageMiddleware');
// const swagger = require('./swagger');

const cors = require('cors');

app.use(cors({
//   origin: 'http://localhost:3001', // Frontend origin
//   credentials: true               // Only if you're using cookies or sessions
}));


app.use(express.json());
// app.use(i18n.init);
// app.use(languageMiddleware);

const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

const patientRoutes = require('./routes/patient');
app.use('/api/patients', patientRoutes);

const institutionRoutes = require('./routes/institution')
app.use('/api/institutions', institutionRoutes);

const platformAdminRoutes = require('./routes/platformAdmin')
app.use('/api/platform-admins', platformAdminRoutes)

const specialtyRoutes = require('./routes/specialty')
app.use('/api/specialties', specialtyRoutes)

const institutionStaffRoutes = require('./routes/institutionStaff');
app.use('/api/institution-staff', institutionStaffRoutes);

const institutionServiceRoutes = require('./routes/institutionService');
app.use('/api/institution-services', institutionServiceRoutes);

const serviceRoutes = require('./routes/service');
app.use('/api/services', serviceRoutes);

const doctorRoutes = require('./routes/doctor');
app.use('/api/doctors', doctorRoutes);

const availabilitytRoutes = require('./routes/availability');
app.use('/api/availability', availabilitytRoutes)

const appointmentRoutes = require('./routes/appointment');
app.use('/api/appointments', appointmentRoutes)

const symptomRoutes = require('./routes/symptom')
app.use('/api/symptoms', symptomRoutes)

const conditionRoutes = require('./routes/condition')
app.use('/api/conditions', conditionRoutes)

const symptomConditionRoutes = require('./routes/symptomCondition')
app.use('/api/symptomConditions', symptomConditionRoutes)

const diagnosisRoutes = require('./routes/diagnosis');
app.use('/api/diagnosis', diagnosisRoutes);

// i18n.configure({
//     locales: ['en', 'rw', 'sw'],
//     directory: path.join(__dirname, 'locales'),
//     defaultLocale: 'en',
//     queryParameter: 'lang',
//     autoReload: true,
//     updateFiles: false,
//     objectNotation: true
// });
  
app.listen(process.env.PORT, () => {
    console.log("🚀App listening on port " + process.env.PORT + " on " + new Date);
})
  
// app.use('/api-docs', swagger.serve, swagger.setup);
  
module.exports = app;