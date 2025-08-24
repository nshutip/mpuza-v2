import React, { useEffect, useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import SymptomSelector from '../../components/Patient/SymptomSelector';
import DiagnosisResult from '../../components/Patient/DiagnosisResult';
import DashboardLayout from '../../layouts/Dashboard';
import styles from '../../styles/Dashboard.module.css';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';

const Diagnosis = () => {
  const [symptoms, setSymptoms] = useState([]);
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [diagnosis, setDiagnosis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchingSymptoms, setFetchingSymptoms] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSymptoms = async () => {
      try {
        const res = await axiosInstance.get('/symptoms');
        setSymptoms(res.data);
      } catch (err) {
        setError('Failed to fetch symptoms');
      } finally {
        setFetchingSymptoms(false);
      }
    };

    fetchSymptoms();
  }, []);

  const handleDiagnose = async () => {
    setLoading(true);
    setError(null);
    setDiagnosis(null);

    try {
      const res = await axiosInstance.post('/diagnosis', {
        symptoms: selectedSymptoms,
      });
      setDiagnosis(res.data);
    } catch (err) {
      setError('Diagnosis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetDiagnosis = () => {
    setDiagnosis(null);
    setSelectedSymptoms([]);
    setError(null);
  };

  return (
    <DashboardLayout 
      title="Self-Diagnosis"
      sidebarItems={[
        { label: 'Dashboard', path: '/patient/dashboard' },
        { label: 'Book Appointment', path: '/patient/book' },
        { label: 'Self-Diagnosis', path: '/patient/diagnosis' },
        { label: 'Profile', path: '/patient/profile' },
      ]}
      userRole="patient"
    >
      <Box className={styles.dashboard}>
        <div className={styles.dashboardCard}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Self-Diagnosis Tool</h2>
            <p className={styles.cardSubtitle}>
              Select your symptoms to get AI-powered health insights. This tool helps identify potential conditions 
              and recommends appropriate healthcare providers.
            </p>
          </div>

          {fetchingSymptoms ? (
            <div className={styles.loadingState}>
              <CircularProgress size={40} style={{ color: '#4caf50' }} />
              <p>Loading symptoms database...</p>
            </div>
          ) : error ? (
            <div className={styles.errorState}>
              <p className={styles.errorText}>{error}</p>
              <Button 
                variant="outlined" 
                color="primary" 
                onClick={() => window.location.reload()}
                className={styles.retryButton}
              >
                Retry
              </Button>
            </div>
          ) : (
            <div className={styles.diagnosisContent}>
              <SymptomSelector
                symptoms={symptoms}
                selectedSymptoms={selectedSymptoms}
                setSelectedSymptoms={setSelectedSymptoms}
              />

              <div className={styles.diagnosisActions}>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleDiagnose}
                  disabled={loading || selectedSymptoms.length === 0}
                  className={styles.diagnoseButton}
                  size="large"
                >
                  {loading ? (
                    <>
                      <CircularProgress size={20} style={{ color: 'white', marginRight: 8 }} />
                      Analyzing Symptoms...
                    </>
                  ) : (
                    'Get Diagnosis'
                  )}
                </Button>

                {selectedSymptoms.length > 0 && (
                  <Button
                    variant="outlined"
                    color="secondary"
                    onClick={resetDiagnosis}
                    className={styles.resetButton}
                  >
                    Reset Selection
                  </Button>
                )}
              </div>

              {diagnosis && (
                <div className={styles.resultSection}>
                  <DiagnosisResult result={diagnosis} />
                </div>
              )}
            </div>
          )}
        </div>
      </Box>
    </DashboardLayout>
  );
};

export default Diagnosis;
