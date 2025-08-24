import React from 'react';
import styles from './BookingWizard.module.css';
import CalendarPicker from './CalendarPicker';

const BookingWizard = ({
  step,
  setStep,
  specialties,
  selectedSpecialty,
  setSelectedSpecialty,
  doctors,
  selectedDoctor,
  setSelectedDoctor,
  institutions,
  selectedInstitution,
  setSelectedInstitution,
  selectedDate,
  setSelectedDate,
  getNextValidDate,
  getAvailableDates,
  generateSlotsForDate,
  availableSlots,
  selectedSlot,
  setSelectedSlot,
  purpose,
  setPurpose,
  handleBooking,
  loading,
  error,
  retry,
}) => {
  const renderError = () => (
    <div className={styles.errorContainer}>
      <div className={styles.errorText}>{error}</div>
      {retry && (
        <button onClick={retry} className={styles.retryButton}>
          Retry
        </button>
      )}
    </div>
  );

  const renderLoading = () => (
    <div className={styles.loadingContainer}>
      <div className={styles.loader}></div>
      <p className={styles.loadingText}>Loading...</p>
    </div>
  );

  return (
    <div className={styles.bookingWizard}>
      {loading && renderLoading()}
      {!loading && error && renderError()}

      {!loading && !error && step === 1 && (
        <div>
          <h3 className={styles.stepHeader}>Select Specialty</h3>
          <div className={styles.specialtyGrid}>
            {specialties.map((specialty) => (
              <button
                key={specialty.id}
                className={`${styles.specialtyButton} ${
                  selectedSpecialty === specialty.name ? styles.selected : ''
                }`}
                onClick={() => {
                  setSelectedSpecialty(specialty.name);
                  setStep(2);
                }}
              >
                {specialty.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {!loading && !error && step === 2 && (
        <div>
          <h3 className={styles.stepHeader}>Choose a Doctor</h3>
          <div className={styles.doctorGrid}>
            {doctors.map((doctor) => (
              <div
                key={doctor.id}
                className={styles.doctorCard}
                onClick={() => {
                  setSelectedDoctor(doctor);
                  setStep(3);
                }}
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
            ))}
          </div>
        </div>
      )}

      {!loading && !error && step === 3 && (
        <div>
          <h3 className={styles.stepHeader}>Select Institution</h3>
          <div className={styles.institutionGrid}>
            {institutions.map((institution) => (
              <div
                key={institution.id}
                className={styles.institutionCard}
                onClick={() => {
                  setSelectedInstitution(institution);
                  setStep(4);
                }}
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
            ))}
          </div>
        </div>
      )}

      {!loading && !error && step === 4 && (
        <div>
          <h3 className={styles.stepHeader}>Pick a Date & Time</h3>

          <div className={styles.dateSection}>
            <label className={styles.dateLabel}>
              Select a Date
            </label>
            
            <CalendarPicker
              selectedDate={selectedDate}
              onDateSelect={setSelectedDate}
              availableDates={getAvailableDates()}
            />
            
            <small className={styles.helpText}>
              Select a date to see available time slots
            </small>
            {selectedDate && (
              <small className={styles.selectedDateText}>
                Selected: {new Date(selectedDate).toLocaleDateString()}
              </small>
            )}
          </div>

          {selectedDate && (
            <>
              <div className={styles.slotsSection}>
                <h4 className={styles.stepHeader}>Available Time Slots</h4>
                {generateSlotsForDate(selectedDate).length > 0 ? (
                  <div className={styles.slotsGrid}>
                    {generateSlotsForDate(selectedDate).map((slotTime, i) => (
                      <button
                        key={i}
                        className={`${styles.slotButton} ${
                          selectedSlot?.toISOString() === slotTime.toISOString()
                            ? styles.selected
                            : ''
                        }`}
                        onClick={() => setSelectedSlot(slotTime)}
                      >
                        {slotTime.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className={styles.noSlotsMessage}>
                    <p>No time slots available for the selected date.</p>
                    <p>Please select a different date or contact the institution for availability.</p>
                  </div>
                )}
              </div>

              {selectedSlot && (
                <>
                  <div className={styles.purposeSection}>
                    <label className={styles.purposeLabel}>
                      Purpose of Appointment (optional)
                    </label>
                    <textarea
                      value={purpose}
                      onChange={(e) => setPurpose(e.target.value)}
                      placeholder="e.g. Yearly check-up, consultation, follow-up..."
                      className={styles.purposeTextarea}
                      rows={3}
                    />
                  </div>

                  <div className={styles.confirmSection}>
                    <button
                      onClick={handleBooking}
                      disabled={!selectedSlot}
                      className={styles.confirmButton}
                    >
                      Confirm Appointment
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}

      {!loading && step > 1 && (
        <div className={styles.backSection}>
          <button
            onClick={() => setStep(step - 1)}
            className={styles.backButton}
          >
            ← Back
          </button>
        </div>
      )}
    </div>
  );
};

export default BookingWizard;
