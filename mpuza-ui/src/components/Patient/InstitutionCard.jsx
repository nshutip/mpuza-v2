import React from 'react';
import styles from './InstitutionCard.module.css';

const InstitutionCard = ({ institution, onSelect }) => {
  return (
    <div
      onClick={onSelect}
      className={styles.institutionCard}
    >
      <h4 className={styles.institutionName}>{institution.name}</h4>
      <p className={styles.institutionInfo}>
        {institution.address_line || 'Location unavailable'}
      </p>
      <p className={styles.institutionInfo}>
        Open: {institution.workingHours || '8:00 AM - 5:00 PM'}
      </p>
      <p className={styles.institutionInfo}>
        Phone: {institution.phone || 'N/A'}
      </p>
    </div>
  );
};

export default InstitutionCard;
