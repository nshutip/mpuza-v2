import React, { useState, useContext, useEffect } from 'react';
import axiosInstance from '../utils/axiosInstance';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import styles from '../styles/Login.module.css';

// Icons for features
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import SecurityIcon from '@mui/icons-material/Security';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PeopleIcon from '@mui/icons-material/People';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [signupData, setSignupData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [signupLoading, setSignupLoading] = useState(false);
  const [signupError, setSignupError] = useState('');
  const { login, getDashboardPath, auth } = useContext(AuthContext);
  const navigate = useNavigate();

  // Navigate to dashboard when auth state changes
  useEffect(() => {
    if (auth?.token) {
      const dashboardPath = getDashboardPath();
      navigate(dashboardPath);
    }
  }, [auth, getDashboardPath, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await axiosInstance.post('/auth/login', { email, password });
      
      // Store the complete response including user data and token
      const authData = {
        token: res.data.token,
        user: res.data.user || res.data
      };
      
      // Just call login - navigation will happen automatically via useEffect
      login(authData);
      
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setSignupError('');
    
    // Validate passwords match
    if (signupData.password !== signupData.confirmPassword) {
      setSignupError('Passwords do not match');
      return;
    }

    // Validate password length
    if (signupData.password.length < 6) {
      setSignupError('Password must be at least 6 characters long');
      return;
    }

    setSignupLoading(true);

    try {
      const res = await axiosInstance.post('/patient/register', {
        firstName: signupData.firstName,
        lastName: signupData.lastName,
        email: signupData.email,
        phone: signupData.phone,
        password: signupData.password,
        role: 'patient'
      });

      // Auto-login after successful signup
      const authData = {
        token: res.data.token,
        user: res.data.user
      };
      
      login(authData);
      
    } catch (err) {
      setSignupError(err.response?.data?.message || 'Signup failed. Please try again.');
    } finally {
      setSignupLoading(false);
    }
  };

  const handleContactAdmin = () => {
    // You can replace this with a modal or redirect to a contact page
    alert('Please contact your healthcare institution administrator to create an account. You can reach them through your institution\'s main office or IT department.');
  };

  const handleLogoError = () => {
    setLogoError(true);
  };

  const toggleSignup = () => {
    setShowSignup(!showSignup);
    setError('');
    setSignupError('');
    setSignupData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: ''
    });
  };

  return (
    <div className={styles.loginContainer}>
      {/* Background Image */}
      <div className={styles.loginBackground}></div>
      
      <div className={styles.loginContent}>
        {/* Left Side - Information */}
        <div className={styles.loginInfo}>
          <div className={styles.loginLogo}>
            {!logoError ? (
              <img 
                src="/Mpuza Logo 1.png" 
                alt="Mpuza Logo" 
                className={styles.logoImage}
                onError={handleLogoError}
              />
            ) : (
              <div className={styles.logoFallback}>
                M
              </div>
            )}
          </div>
          
          <h1 className={styles.loginTitle}>
            Welcome to Mpuza
          </h1>
          
          <p className={styles.loginSubtitle}>
            Your comprehensive digital health platform connecting patients, healthcare providers, and institutions for better healthcare delivery.
          </p>
          
          <ul className={styles.loginFeatures}>
            <li className={styles.loginFeature}>
              <LocalHospitalIcon className={styles.featureIcon} />
              Access to qualified healthcare professionals
            </li>
            <li className={styles.loginFeature}>
              <SecurityIcon className={styles.featureIcon} />
              Secure and confidential medical records
            </li>
            <li className={styles.loginFeature}>
              <AccessTimeIcon className={styles.featureIcon} />
              24/7 appointment booking and management
            </li>
            <li className={styles.loginFeature}>
              <PeopleIcon className={styles.featureIcon} />
              Seamless coordination between institutions
            </li>
          </ul>
        </div>

        {/* Right Side - Login/Signup Form */}
        <div className={styles.loginFormContainer}>
          {!showSignup ? (
            // Login Form
            <>
              <div className={styles.loginFormTitle}>
                <h2 className={styles.formTitle}>Sign In</h2>
                <p className={styles.formSubtitle}>Access your healthcare dashboard</p>
              </div>
              
              <form onSubmit={handleLogin} className={styles.loginForm}>
                {error && (
                  <div className={styles.errorMessage}>
                    {error}
                  </div>
                )}
                
                <div className={styles.formGroup}>
                  <label htmlFor="email" className={styles.formLabel}>
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="Enter your email address"
                    className={styles.formInput}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                    autoComplete="email"
                    autoFocus
                  />
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="password" className={styles.formLabel}>
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    className={styles.formInput}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                    autoComplete="current-password"
                  />
                </div>
                
                <button
                  type="submit"
                  disabled={loading}
                  className={styles.submitButton}
                >
                  <div className={styles.buttonContent}>
                    {loading && <div className={styles.loadingSpinner}></div>}
                    {loading ? 'Signing In...' : 'Sign In'}
                  </div>
                </button>
              </form>
              
              <div className={styles.loginFooter}>
                <p className={styles.footerText}>
                  Don't have an account?
                </p>
                <div className={styles.footerButtons}>
                  <button 
                    type="button"
                    className={styles.primaryButton}
                    onClick={toggleSignup}
                  >
                    Create Patient Account
                  </button>
                  <button 
                    type="button"
                    className={styles.contactButton}
                    onClick={handleContactAdmin}
                  >
                    Contact Administrator
                  </button>
                </div>
              </div>
            </>
          ) : (
            // Signup Form
            <>
              <div className={styles.loginFormTitle}>
                <h2 className={styles.formTitle}>Create Account</h2>
                <p className={styles.formSubtitle}>Join Mpuza for better healthcare</p>
              </div>
              
              <form onSubmit={handleSignup} className={styles.loginForm}>
                {signupError && (
                  <div className={styles.errorMessage}>
                    {signupError}
                  </div>
                )}
                
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label htmlFor="firstName" className={styles.formLabel}>
                      First Name
                    </label>
                    <input
                      id="firstName"
                      type="text"
                      placeholder="Enter your first name"
                      className={styles.formInput}
                      value={signupData.firstName}
                      onChange={(e) => setSignupData({...signupData, firstName: e.target.value})}
                      required
                      disabled={signupLoading}
                      autoComplete="given-name"
                    />
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label htmlFor="lastName" className={styles.formLabel}>
                      Last Name
                    </label>
                    <input
                      id="lastName"
                      type="text"
                      placeholder="Enter your last name"
                      className={styles.formInput}
                      value={signupData.lastName}
                      onChange={(e) => setSignupData({...signupData, lastName: e.target.value})}
                      required
                      disabled={signupLoading}
                      autoComplete="family-name"
                    />
                  </div>
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="signupEmail" className={styles.formLabel}>
                    Email Address
                  </label>
                  <input
                    id="signupEmail"
                    type="email"
                    placeholder="Enter your email address"
                    className={styles.formInput}
                    value={signupData.email}
                    onChange={(e) => setSignupData({...signupData, email: e.target.value})}
                    required
                    disabled={signupLoading}
                    autoComplete="email"
                  />
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="phone" className={styles.formLabel}>
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    className={styles.formInput}
                    value={signupData.phone}
                    onChange={(e) => setSignupData({...signupData, phone: e.target.value})}
                    required
                    disabled={signupLoading}
                    autoComplete="tel"
                  />
                </div>
                
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label htmlFor="signupPassword" className={styles.formLabel}>
                      Password
                    </label>
                    <input
                      id="signupPassword"
                      type="password"
                      placeholder="Create a password"
                      className={styles.formInput}
                      value={signupData.password}
                      onChange={(e) => setSignupData({...signupData, password: e.target.value})}
                      required
                      disabled={signupLoading}
                      minLength={6}
                      autoComplete="new-password"
                    />
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label htmlFor="confirmPassword" className={styles.formLabel}>
                      Confirm Password
                    </label>
                    <input
                      id="confirmPassword"
                      type="password"
                      placeholder="Confirm your password"
                      className={styles.formInput}
                      value={signupData.confirmPassword}
                      onChange={(e) => setSignupData({...signupData, confirmPassword: e.target.value})}
                      required
                      disabled={signupLoading}
                      minLength={6}
                      autoComplete="new-password"
                    />
                  </div>
                </div>
                
                <button
                  type="submit"
                  disabled={signupLoading}
                  className={styles.submitButton}
                >
                  <div className={styles.buttonContent}>
                    {signupLoading && <div className={styles.loadingSpinner}></div>}
                    {signupLoading ? 'Creating Account...' : 'Create Account'}
                  </div>
                </button>
              </form>
              
              <div className={styles.loginFooter}>
                <p className={styles.footerText}>
                  Already have an account?
                </p>
                <button 
                  type="button"
                  className={styles.backToLoginButton}
                  onClick={toggleSignup}
                >
                  Back to Login
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
