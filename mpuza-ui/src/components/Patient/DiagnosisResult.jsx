import React from 'react';
import styles from './DiagnosisResult.module.css';

const DiagnosisResult = ({ result }) => {
  const { diagnosis, suggested_doctors, suggested_institutions, service_used } = result;

  return (
    <div className={styles.diagnosisResult}>
      <div className={styles.resultHeader}>
        <h3 className={styles.resultTitle}>AI Diagnosis Results</h3>
        <p className={styles.resultSubtitle}>
          Based on your selected symptoms, here are the possible conditions and recommendations.
        </p>
      </div>

      {/* Top Suspected Conditions */}
      <div className={styles.resultSection}>
        <h4 className={styles.sectionTitle}>Top Suspected Conditions</h4>
        <div className={styles.conditionsList}>
          {diagnosis.map((cond, idx) => (
            <div key={idx} className={styles.conditionCard}>
              <div className={styles.conditionHeader}>
                <span className={styles.conditionName}>{cond.name}</span>
                <span className={styles.confidenceScore}>{cond.score_percent}%</span>
              </div>
              <p className={styles.conditionDescription}>{cond.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended Doctors */}
      {suggested_doctors && suggested_doctors.length > 0 && (
        <div className={styles.resultSection}>
          <h4 className={styles.sectionTitle}>Recommended Healthcare Providers</h4>
          <div className={styles.doctorsList}>
            {suggested_doctors.map((doc, idx) => (
              <div key={idx} className={styles.doctorCard}>
                <div className={styles.doctorInfo}>
                  <span className={styles.doctorName}>{doc.name}</span>
                  {doc.institutions && doc.institutions.length > 0 && (
                    <div className={styles.institutionsList}>
                      <span className={styles.institutionsLabel}>Available at:</span>
                      {doc.institutions.map((inst) => (
                        <span key={inst.id} className={styles.institutionName}>
                          {inst.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggested Institutions */}
      {suggested_institutions && suggested_institutions.length > 0 && (
        <div className={styles.resultSection}>
          <h4 className={styles.sectionTitle}>Recommended Medical Institutions</h4>
          <div className={styles.institutionsGrid}>
            {suggested_institutions.map((inst, idx) => (
              <div key={idx} className={styles.institutionCard}>
                <span className={styles.institutionName}>{inst.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Service Information */}
      {service_used && (
        <div className={styles.serviceInfo}>
          <div className={styles.serviceCard}>
            <h5 className={styles.serviceTitle}>AI Service Used</h5>
            <div className={styles.serviceDetails}>
              <span className={styles.serviceName}>{service_used.name}</span>
              <span className={styles.serviceCost}>{service_used.cost} RWF</span>
            </div>
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className={styles.disclaimer}>
        <div className={styles.disclaimerIcon}>⚠️</div>
        <div className={styles.disclaimerContent}>
          <h5 className={styles.disclaimerTitle}>Important Disclaimer</h5>
          <p className={styles.disclaimerText}>
            These results are system-generated and should not be considered as a medical diagnosis. 
            They are for informational purposes only. Please consult a qualified healthcare 
            professional for proper medical advice and treatment.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DiagnosisResult;
