# Mpuza - Digital Health Platform

A comprehensive, modern healthcare management system designed to connect patients, healthcare providers, and institutions through an intuitive digital platform. Built with cutting-edge technologies and a focus on user experience, Mpuza streamlines healthcare operations and improves patient care delivery.

## 🏥 Overview

Mpuza is a full-stack digital health platform that facilitates seamless communication and coordination between patients, doctors, healthcare institutions, and administrators. The platform supports multiple healthcare service types including hospitals, clinics, laboratories, pharmacies, and telemedicine services.

## ✨ Key Features

### 🔐 Multi-Role Authentication System
- **Patient Portal**: Book appointments, view medical records, track diagnosis history
- **Doctor Portal**: Manage appointments, view patient records, update medical information
- **Institution Staff**: Admin and manager roles for healthcare facility management
- **Platform Admin**: System-wide oversight and management capabilities

### 🏥 Healthcare Institution Management
- Comprehensive institution profiles with location services
- Service catalog management
- Staff and doctor assignment
- Operating hours and availability tracking
- Multi-type support (hospitals, clinics, labs, pharmacies, telemedicine)

### 📅 Advanced Appointment System
- Real-time availability tracking
- Automated slot generation
- Multi-institution booking
- Appointment history and management
- Integration with doctor schedules

### 🩺 Medical Records & Diagnosis
- Symptom-based condition tracking
- Diagnosis history management
- Medical record maintenance
- Patient health monitoring
- Condition-symptom correlation system

### 📍 Location & Mapping Services
- Google Maps integration
- Institution discovery by location
- Geographic healthcare access
- Distance-based service recommendations

### 🔒 Security & Privacy
- JWT-based authentication
- Role-based access control
- Secure data transmission
- HIPAA-compliant data handling

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js with Express.js
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: JWT with bcrypt password hashing
- **Email**: Nodemailer for notifications
- **API Documentation**: Swagger/OpenAPI
- **Internationalization**: i18n support (English, Kinyarwanda, Swahili)

### Frontend
- **Framework**: React 19 with modern hooks
- **UI Library**: Material-UI (MUI) v7
- **Routing**: React Router v7
- **State Management**: React Context API
- **HTTP Client**: Axios with interceptors
- **Maps**: Google Maps API integration
- **Styling**: CSS Modules and Material-UI theming

### Development Tools
- **Package Manager**: npm
- **Development Server**: Nodemon for backend, React Scripts for frontend
- **Code Quality**: ESLint configuration
- **Testing**: Jest and React Testing Library

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn package manager
- Google Maps API key (for location services)

### Installation

#### 1. Clone the Repository
```bash
git clone <repository-url>
cd "Mpuza - Digital health platform"
```

#### 2. Backend Setup
```bash
cd mpuza-backend-v2
npm install

# Create .env file with your configuration
cp .env.example .env

# Configure your environment variables
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=your_db_name
DB_HOST=localhost
DB_PORT=5432
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email
EMAIL_PASS=your_email_password
GOOGLE_MAPS_API_KEY=your_google_maps_key

# Run database migrations
npx sequelize-cli db:migrate

# Seed initial data
npx sequelize-cli db:seed:all

# Start development server
npm run dev
```

#### 3. Frontend Setup
```bash
cd mpuza-ui
npm install

# Create .env file with your configuration
cp .env.example .env

# Configure your environment variables
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_GOOGLE_MAPS_API_KEY=your_google_maps_key

# Start development server
npm start
```

### Environment Variables

#### Backend (.env)
```env
# Database Configuration
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=your_db_name
DB_HOST=localhost
DB_PORT=5432

# JWT Configuration
JWT_SECRET=your_jwt_secret_key

# Email Configuration
EMAIL_USER=your_email@example.com
EMAIL_PASS=your_email_password

# Server Configuration
PORT=5000
NODE_ENV=development
```

#### Frontend (.env)
```env
# API Configuration
REACT_APP_API_URL=http://localhost:5000/api

# Google Maps
REACT_APP_GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# App Configuration
REACT_APP_NAME=Mpuza
REACT_APP_VERSION=1.0.0
```

## 📁 Project Structure

```
Mpuza - Digital health platform/
├── mpuza-backend-v2/          # Backend API server
│   ├── config/                # Database and app configuration
│   ├── controllers/           # API endpoint controllers
│   ├── middleware/            # Authentication and validation middleware
│   ├── migrations/            # Database schema migrations
│   ├── models/                # Sequelize data models
│   ├── routes/                # API route definitions
│   ├── seeders/               # Database seed data
│   ├── utils/                 # Helper utilities
│   └── index.js               # Main server file
├── mpuza-ui/                  # Frontend React application
│   ├── public/                # Static assets
│   ├── src/                   # React source code
│   │   ├── components/        # Reusable UI components
│   │   ├── contexts/          # React context providers
│   │   ├── layouts/           # Page layout components
│   │   ├── pages/             # Application pages
│   │   ├── routes/            # Route definitions
│   │   ├── services/          # API service functions
│   │   └── utils/             # Helper utilities
│   └── package.json           # Frontend dependencies
└── README.md                  # This file
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout

### Patients
- `GET /api/patients` - Get patient list
- `GET /api/patients/:id` - Get patient details
- `PUT /api/patients/:id` - Update patient information
- `DELETE /api/patients/:id` - Delete patient

### Doctors
- `GET /api/doctors` - Get doctor list
- `GET /api/doctors/:id` - Get doctor details
- `POST /api/doctors` - Create new doctor
- `PUT /api/doctors/:id` - Update doctor information

### Institutions
- `GET /api/institutions` - Get institution list
- `GET /api/institutions/:id` - Get institution details
- `POST /api/institutions` - Create new institution
- `PUT /api/institutions/:id` - Update institution

### Appointments
- `GET /api/appointments` - Get appointment list
- `POST /api/appointments` - Create new appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Cancel appointment

### Medical Records
- `GET /api/diagnosis` - Get diagnosis history
- `POST /api/diagnosis` - Create new diagnosis
- `GET /api/conditions` - Get medical conditions
- `GET /api/symptoms` - Get symptom list

## 👥 User Roles & Permissions

### Patient
- Book and manage appointments
- View medical records and diagnosis history
- Search for healthcare institutions
- Update personal information
- Access telemedicine services

### Doctor
- View and manage patient appointments
- Access patient medical records
- Update diagnosis and treatment information
- Manage availability schedules
- View institutional assignments

### Institution Staff
- **Institution Admin**: Manage institution settings, staff, and services
- **Institution Manager**: Handle appointments, patient records, and reports

### Platform Admin
- System-wide user management
- Institution verification and approval
- Service and specialty management
- Platform analytics and reporting
- Global system configuration

## 🗄️ Database Schema

The platform uses a comprehensive PostgreSQL database with the following key entities:

- **Users**: Core user accounts with role-based access
- **Institutions**: Healthcare facilities with location and service information
- **Doctors**: Medical professionals with specialties and institutional assignments
- **Patients**: Individual users seeking healthcare services
- **Appointments**: Scheduled consultations and medical visits
- **Medical Records**: Patient health information and diagnosis history
- **Services & Specialties**: Healthcare offerings and medical disciplines
- **Availability**: Doctor and institution scheduling information

## 🚀 Deployment

### Production Build
```bash
# Backend
cd mpuza-backend-v2
npm run build
NODE_ENV=production npm start

# Frontend
cd mpuza-ui
npm run build
```

### Docker Deployment (Recommended)
```bash
# Build and run with Docker Compose
docker-compose up -d
```

### Environment Considerations
- Set `NODE_ENV=production`
- Configure production database credentials
- Set up SSL certificates for HTTPS
- Configure reverse proxy (nginx/Apache)
- Set up monitoring and logging

## 🧪 Testing

### Backend Testing
```bash
cd mpuza-backend-v2
npm test
```

### Frontend Testing
```bash
cd mpuza-ui
npm test
```

### API Testing
The platform includes Swagger documentation for API testing:
- Development: `http://localhost:5000/api-docs`
- Production: `https://your-domain.com/api-docs`

## 🔒 Security Features

- **Authentication**: JWT-based token system
- **Authorization**: Role-based access control (RBAC)
- **Data Encryption**: Password hashing with bcrypt
- **Input Validation**: Comprehensive request validation
- **CORS Protection**: Configurable cross-origin resource sharing
- **Rate Limiting**: API request throttling
- **SQL Injection Protection**: Parameterized queries with Sequelize

## 🌐 Internationalization

The platform supports multiple languages:
- English (default)
- Kinyarwanda (Rwanda)
- Swahili (East Africa)

Language can be changed via query parameter: `?lang=rw`

## 📱 Mobile Responsiveness

The frontend is fully responsive and optimized for:
- Desktop computers
- Tablets
- Mobile phones
- Various screen resolutions

## 🤝 Contributing

We welcome contributions to improve Mpuza! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow existing code style and conventions
- Write comprehensive tests for new features
- Update documentation for API changes
- Ensure mobile responsiveness
- Test across different browsers and devices

## 📄 License

This project is licensed under the ISC License - see the LICENSE file for details.

## 🆘 Support

### Documentation
- API Documentation: Available via Swagger UI
- Code Comments: Comprehensive inline documentation
- Database Schema: Migration files and model definitions

### Getting Help
- Check existing issues in the repository
- Review the API documentation
- Examine the code examples and seeders
- Contact the development team

### Common Issues
- **Database Connection**: Verify PostgreSQL is running and credentials are correct
- **Port Conflicts**: Ensure ports 3000 (frontend) and 5000 (backend) are available
- **Environment Variables**: Double-check .env file configuration
- **Dependencies**: Run `npm install` in both directories if issues occur

## 🔮 Roadmap

### Upcoming Features
- **Telemedicine Integration**: Video consultation capabilities
- **Payment Processing**: Secure payment gateway integration
- **Mobile App**: Native iOS and Android applications
- **AI-Powered Diagnosis**: Machine learning symptom analysis
- **Advanced Analytics**: Comprehensive healthcare insights
- **Integration APIs**: Third-party healthcare system connectivity

### Performance Improvements
- **Caching**: Redis integration for improved response times
- **CDN**: Content delivery network for static assets
- **Database Optimization**: Query optimization and indexing
- **Load Balancing**: Horizontal scaling capabilities

---

**Mpuza - Empowering Healthcare Through Technology** 🏥💻

*Built with ❤️ for better healthcare delivery*

