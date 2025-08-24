import React, { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const TestAuth = () => {
  const { auth, getUserRole, getBaseUserRole, getUserProfile, getDashboardPath, logout, isInstitutionStaff } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleGoToDashboard = () => {
    const dashboardPath = getDashboardPath();
    navigate(dashboardPath);
  };

  if (!auth) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>Not Authenticated</h2>
        <p>Please log in to access the dashboard.</p>
        <button onClick={() => navigate('/login')}>Go to Login</button>
      </div>
    );
  }

  const userRole = getUserRole();
  const baseUserRole = getBaseUserRole();
  const userProfile = getUserProfile();

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Authentication Test Page</h1>
      
      <div style={{ marginBottom: '20px', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
        <h3>Authentication Status</h3>
        <p><strong>Authenticated:</strong> {auth ? 'Yes' : 'No'}</p>
        <p><strong>Token:</strong> {auth?.token ? 'Present' : 'Missing'}</p>
        <p><strong>Base User Role:</strong> {baseUserRole || 'Unknown'}</p>
        <p><strong>Effective Role:</strong> {userRole || 'Unknown'}</p>
        <p><strong>Is Institution Staff:</strong> {isInstitutionStaff() ? 'Yes' : 'No'}</p>
        <p><strong>Dashboard Path:</strong> {getDashboardPath()}</p>
      </div>

      <div style={{ marginBottom: '20px', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
        <h3>User Profile</h3>
        <pre style={{ background: '#f5f5f5', padding: '10px', borderRadius: '4px', overflow: 'auto' }}>
          {JSON.stringify(userProfile, null, 2)}
        </pre>
      </div>

      <div style={{ marginBottom: '20px', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
        <h3>Role-Based Navigation</h3>
        <p>Based on your role ({userRole}), you should be able to access:</p>
        <ul>
          {userRole === 'patient' && (
            <>
              <li><a href="/patient/dashboard">Patient Dashboard</a></li>
              <li><a href="/patient/book">Book Appointment</a></li>
              <li><a href="/patient/diagnosis">Self-Diagnosis</a></li>
            </>
          )}
          {userRole === 'doctor' && (
            <>
              <li><a href="/doctor/dashboard">Doctor Dashboard</a></li>
              <li><a href="/doctor/appointments">Manage Appointments</a></li>
              <li><a href="/doctor/patients">Patient Records</a></li>
            </>
          )}
          {userRole === 'platform_admin' && (
            <>
              <li><a href="/platform-admin/dashboard">Platform Admin Dashboard</a></li>
              <li><a href="/platform-admin/users">User Management</a></li>
              <li><a href="/platform-admin/institutions">Institution Management</a></li>
            </>
          )}
          {userRole === 'institution_admin' && (
            <>
              <li><a href="/institution-admin/dashboard">Institution Admin Dashboard</a></li>
              <li><a href="/institution-admin/staff">Staff Management</a></li>
              <li><a href="/institution-admin/doctors">Doctor Management</a></li>
            </>
          )}
          {userRole === 'institution_manager' && (
            <>
              <li><a href="/institution-manager/dashboard">Institution Manager Dashboard</a></li>
              <li><a href="/institution-manager/schedule">Schedule Management</a></li>
              <li><a href="/institution-manager/resources">Resource Management</a></li>
            </>
          )}
        </ul>
        
        {isInstitutionStaff() && (
          <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#e3f2fd', borderRadius: '4px' }}>
            <h4>Institution Staff Information</h4>
            <p><strong>Base Role:</strong> {baseUserRole}</p>
            <p><strong>Institution Role:</strong> {userRole}</p>
            <p><strong>Access Level:</strong> {userRole === 'institution_admin' ? 'Administrative' : 'Operational'}</p>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button 
          onClick={handleGoToDashboard}
          style={{ 
            padding: '10px 20px', 
            backgroundColor: '#4caf50', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Go to Dashboard
        </button>
        <button 
          onClick={handleLogout}
          style={{ 
            padding: '10px 20px', 
            backgroundColor: '#f44336', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default TestAuth;
