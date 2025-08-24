import React, { useEffect, useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import styles from './SymptomSelector.module.css';

const SymptomSelector = ({ selectedSymptoms, setSelectedSymptoms }) => {
  const [symptoms, setSymptoms] = useState([]);

  useEffect(() => {
    const fetchSymptoms = async () => {
      try {
        const res = await axiosInstance.get('/symptoms');
        setSymptoms(res.data);
      } catch (err) {
        console.error('Failed to fetch symptoms');
      }
    };
    fetchSymptoms();
  }, []);

  const toggleSymptom = (id) => {
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((sym) => sym !== id) : [...prev, id]
    );
  };

  return (
    <div className={styles.symptomSelector}>
      <div className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>Select Your Symptoms</h3>
        <p className={styles.sectionDescription}>
          Check all symptoms you are currently experiencing. You can select multiple symptoms.
        </p>
        {selectedSymptoms.length > 0 && (
          <div className={styles.selectionCount}>
            {selectedSymptoms.length} symptom{selectedSymptoms.length !== 1 ? 's' : ''} selected
          </div>
        )}
      </div>

      <div className={styles.symptomsGrid}>
        {symptoms.map((symptom) => (
          <button
            key={symptom.id}
            onClick={() => toggleSymptom(symptom.id)}
            className={`${styles.symptomButton} ${
              selectedSymptoms.includes(symptom.id) ? styles.selected : ''
            }`}
          >
            <span className={styles.symptomName}>{symptom.name}</span>
            {selectedSymptoms.includes(symptom.id) && (
              <span className={styles.checkmark}>✓</span>
            )}
          </button>
        ))}
      </div>

      {selectedSymptoms.length === 0 && (
        <div className={styles.emptyState}>
          <p>No symptoms selected yet. Please select the symptoms you are experiencing.</p>
        </div>
      )}
    </div>
  );
};

export default SymptomSelector;
