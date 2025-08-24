import React, { useState, useEffect, useCallback } from 'react';
import styles from './CalendarPicker.module.css';

const CalendarPicker = ({ 
  selectedDate, 
  onDateSelect, 
  availableDates, // Array of available date strings (YYYY-MM-DD)
  className = ''
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isOpen, setIsOpen] = useState(false);

  // Initialize with selected date or current month
  useEffect(() => {
    if (selectedDate) {
      setCurrentMonth(new Date(selectedDate));
    }
  }, [selectedDate]);

  const getPreviousMonth = useCallback(() => {
    const prevMonth = new Date(currentMonth);
    prevMonth.setMonth(prevMonth.getMonth() - 1);
    setCurrentMonth(prevMonth);
  }, [currentMonth]);

  const getNextMonth = useCallback(() => {
    const nextMonth = new Date(currentMonth);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    setCurrentMonth(nextMonth);
  }, [currentMonth]);

  // Handle click outside to close calendar
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isOpen && !event.target.closest(`.${styles.calendarPicker}`)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isOpen]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!isOpen) return;
      
      switch (event.key) {
        case 'Escape':
          setIsOpen(false);
          break;
        case 'ArrowLeft':
          event.preventDefault();
          getPreviousMonth();
          break;
        case 'ArrowRight':
          event.preventDefault();
          getNextMonth();
          break;
        default:
          break;
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen, getPreviousMonth, getNextMonth]);

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    return { daysInMonth, startingDayOfWeek };
  };

  const isDateAvailable = (date) => {
    if (!availableDates || availableDates.length === 0) {
      return false; // No availability data means no dates are available
    }
    
    const dateString = date.toISOString().split('T')[0];
    return availableDates.includes(dateString);
  };

  const isDateSelectable = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Date must be today or in the future AND available
    return date >= today && isDateAvailable(date);
  };

  const handleDateClick = (date) => {
    if (isDateSelectable(date)) {
      onDateSelect(date.toISOString().split('T')[0]);
      setIsOpen(false);
    }
  };

  const formatMonthYear = (date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
  };

  const renderCalendarDays = () => {
    const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentMonth);
    const days = [];
    const today = new Date();
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(<div key={`empty-${i}`} className={styles.calendarDay} />);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
      const isSelected = selectedDate === date.toISOString().split('T')[0];
      const isSelectable = isDateSelectable(date);
      const isToday = date.toDateString() === today.toDateString();
      const isAvailable = isDateAvailable(date);
      
      days.push(
        <button
          key={day}
          className={`${styles.calendarDay} ${
            isSelected ? styles.selected : ''
          } ${isToday ? styles.today : ''} ${
            !isSelectable ? styles.disabled : ''
          } ${isAvailable ? styles.available : ''}`}
          onClick={() => handleDateClick(date)}
          disabled={!isSelectable}
          aria-label={`${date.toLocaleDateString()} ${isSelected ? '(selected)' : ''} ${isAvailable ? '(available)' : '(not available)'}`}
        >
          {day}
        </button>
      );
    }
    
    return days;
  };

  const toggleCalendar = () => {
    setIsOpen(!isOpen);
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    if (value && value.match(/^\d{4}-\d{2}-\d{2}$/)) {
      onDateSelect(value);
    }
  };

  return (
    <div className={`${styles.calendarPicker} ${className}`}>
      <div className={styles.inputContainer}>
        <input
          type="date"
          value={selectedDate || ''}
          onChange={handleInputChange}
          className={styles.dateInput}
          min={availableDates && availableDates.length > 0 ? availableDates[0] : undefined}
          max={availableDates && availableDates.length > 0 ? availableDates[availableDates.length - 1] : undefined}
          onClick={toggleCalendar}
          readOnly
          aria-label="Select appointment date"
          aria-describedby="calendar-description"
        />
        <button
          type="button"
          className={styles.calendarButton}
          onClick={toggleCalendar}
          aria-label="Open calendar"
          aria-expanded={isOpen}
          aria-haspopup="true"
        >
          📅
        </button>
      </div>
      
      {isOpen && (
        <div 
          className={styles.calendarDropdown}
          role="dialog"
          aria-modal="true"
          aria-label="Calendar picker"
          id="calendar-description"
        >
          <div className={styles.calendarHeader}>
            <button
              type="button"
              onClick={getPreviousMonth}
              className={styles.navButton}
              aria-label="Previous month"
            >
              ‹
            </button>
            <h3 className={styles.monthYear} aria-live="polite">
              {formatMonthYear(currentMonth)}
            </h3>
            <button
              type="button"
              onClick={getNextMonth}
              className={styles.navButton}
              aria-label="Next month"
            >
              ›
            </button>
          </div>
          
          <div className={styles.calendarGrid}>
            {/* Day headers */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className={styles.dayHeader}>
                {day}
              </div>
            ))}
            
            {/* Calendar days */}
            {renderCalendarDays()}
          </div>
          
          <div className={styles.calendarFooter}>
            <div className={styles.legend}>
              <div className={styles.legendItem}>
                <span className={`${styles.legendDot} ${styles.available}`}></span>
                Available dates
              </div>
              <div className={styles.legendItem}>
                <span className={`${styles.legendDot} ${styles.disabled}`}></span>
                Not available
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarPicker;
