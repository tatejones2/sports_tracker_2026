import React from 'react';
import { format, addDays, subDays } from 'date-fns';
import styles from './DateSelector.module.css';

export function DateSelector({ selectedDate, onDateChange }) {
  const handlePrevDay = () => {
    onDateChange(subDays(selectedDate, 1));
  };

  const handleNextDay = () => {
    onDateChange(addDays(selectedDate, 1));
  };

  const handleToday = () => {
    onDateChange(new Date());
  };

  const isToday = format(selectedDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');

  return (
    <div className={styles.selector}>
      <button 
        className={styles.arrow}
        onClick={handlePrevDay}
        aria-label="Previous day"
      >
        ◀
      </button>
      
      <div className={styles.dateDisplay}>
        <div className={styles.dayName}>
          {format(selectedDate, 'EEEE')}
        </div>
        <div className={styles.date}>
          {format(selectedDate, 'MMM d, yyyy')}
        </div>
        {!isToday && (
          <button className={styles.todayLink} onClick={handleToday}>
            Today
          </button>
        )}
      </div>

      <button 
        className={styles.arrow}
        onClick={handleNextDay}
        aria-label="Next day"
      >
        ▶
      </button>
    </div>
  );
}
