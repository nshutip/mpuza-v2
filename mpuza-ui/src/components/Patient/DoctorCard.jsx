import React from 'react';
import styles from './DoctorCard.module.css';

const DoctorCard = ({ doctor, onSelect }) => {
  return (
    <div
      onClick={onSelect}
      className={styles.doctorCard}
    >
      <h4 className={styles.doctorName}>
        Dr. {doctor.user.first_name} {doctor.user.last_name}
      </h4>
      <p className={styles.doctorSpecialty}>{doctor.specialty}</p>
      <p className={styles.doctorInfo}>
        Experience: {doctor.experience || 'N/A'} years
      </p>
      <p className={styles.doctorInfo}>
        Rating: ⭐ {doctor.rating || '4.5'}
      </p>
    </div>
  );
};

export default DoctorCard;
